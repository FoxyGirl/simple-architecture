import { beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/api';
import { store } from '~/store';
import {
  beginTicketPurchase,
  clearTicketPurchase,
  selectPurchaseHallId,
  selectPurchaseSeats,
  selectPurchaseShow,
  selectPurchaseShowtimeId,
  setCinemas,
} from '~/store/ticketPurchase';
import { stubTicketsApi } from '~/test/tickets-api-mock';

import { resetPurchaseDraft } from '../resetPurchaseDraft';
import { selectPurchaseHall } from '../selectPurchaseHall';
import { selectPurchaseShowtime } from '../selectPurchaseShowtime';
import { togglePurchaseSeat as toggleSeat } from '../togglePurchaseSeat';

import { cinema, show } from './fixtures';

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();
  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

const draftOf = () => ({
  show: selectPurchaseShow(store.getState()),
  hallId: selectPurchaseHallId(store.getState()),
  showtimeId: selectPurchaseShowtimeId(store.getState()),
  seats: selectPurchaseSeats(store.getState()),
});

describe('purchase draft tasks', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(clearTicketPurchase());
  });

  it('selectPurchaseHall keeps the show and drops the later steps', () => {
    store.dispatch(beginTicketPurchase(show(11)));
    selectPurchaseShowtime('hall-1-st-2');
    toggleSeat({ row: 'C', number: 7 });

    selectPurchaseHall('hall-2');

    expect(draftOf()).toEqual({
      show: show(11),
      hallId: 'hall-2',
      showtimeId: null,
      seats: [],
    });
  });

  it('toggles seats in selection order until the hall changes', () => {
    store.dispatch(beginTicketPurchase(show(11)));
    selectPurchaseHall('hall-1');
    toggleSeat({ row: 'C', number: 7 });
    toggleSeat({ row: 'C', number: 8 });

    expect(draftOf().seats).toEqual([
      { row: 'C', number: 7 },
      { row: 'C', number: 8 },
    ]);

    toggleSeat({ row: 'C', number: 7 });

    expect(draftOf().seats).toEqual([{ row: 'C', number: 8 }]);
  });

  it('selectPurchaseShowtime keeps hall and show but drops the seats', () => {
    store.dispatch(beginTicketPurchase(show(11)));
    selectPurchaseHall('hall-1');
    toggleSeat({ row: 'C', number: 7 });

    selectPurchaseShowtime('hall-1-st-1');

    expect(draftOf()).toEqual({
      show: show(11),
      hallId: 'hall-1',
      showtimeId: 'hall-1-st-1',
      seats: [],
    });
  });

  it('resetPurchaseDraft clears the draft but keeps the catalog cache', () => {
    stubTicketsApi(api, { cinemas: () => ({ cinemas: [cinema()] }) });
    store.dispatch(setCinemas([cinema()]));
    store.dispatch(beginTicketPurchase(show(11)));
    selectPurchaseHall('hall-1');

    resetPurchaseDraft();

    expect(draftOf()).toEqual({
      show: null,
      hallId: null,
      showtimeId: null,
      seats: [],
    });
    expect(store.getState().ticketPurchase.cinemas).toEqual([cinema()]);
  });

  it('clearTicketPurchase drops draft and catalog — the user-switch seam', () => {
    store.dispatch(setCinemas([cinema()]));
    store.dispatch(beginTicketPurchase(show(11)));

    store.dispatch(clearTicketPurchase());

    expect(draftOf()).toEqual({
      show: null,
      hallId: null,
      showtimeId: null,
      seats: [],
    });
    expect(store.getState().ticketPurchase.cinemas).toBeNull();
  });
});

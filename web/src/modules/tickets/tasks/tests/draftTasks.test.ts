import { beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/api';
import { store } from '~/store';
import {
  clearTicketPurchase,
  selectPurchaseHallId,
  selectPurchaseSeat,
  selectPurchaseShow,
  selectPurchaseShowtimeId,
  setCinemas,
} from '~/store/ticketPurchase';
import { stubTicketsApi } from '~/test/tickets-api-mock';

import { resetPurchaseDraft } from '../resetPurchaseDraft';
import { selectPurchaseHall } from '../selectPurchaseHall';
import { selectPurchaseSeat as selectSeat } from '../selectPurchaseSeat';
import { selectPurchaseShowtime } from '../selectPurchaseShowtime';
import { startTicketPurchase } from '../startTicketPurchase';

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
  seat: selectPurchaseSeat(store.getState()),
});

describe('purchase draft tasks', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(clearTicketPurchase());
  });

  it('startTicketPurchase stores the show and drops a previous draft', () => {
    startTicketPurchase(show(11));
    selectPurchaseHall('hall-1');
    selectPurchaseShowtime('hall-1-st-2');
    selectSeat({ row: 'C', number: 7 });

    startTicketPurchase(show(12));

    expect(draftOf()).toEqual({
      show: show(12),
      hallId: null,
      showtimeId: null,
      seat: null,
    });
  });

  it('selectPurchaseHall keeps the show and drops the later steps', () => {
    startTicketPurchase(show(11));
    selectPurchaseShowtime('hall-1-st-2');
    selectSeat({ row: 'C', number: 7 });

    selectPurchaseHall('hall-2');

    expect(draftOf()).toEqual({
      show: show(11),
      hallId: 'hall-2',
      showtimeId: null,
      seat: null,
    });
  });

  it('selectPurchaseShowtime keeps hall and show but drops the seat', () => {
    startTicketPurchase(show(11));
    selectPurchaseHall('hall-1');
    selectSeat({ row: 'C', number: 7 });

    selectPurchaseShowtime('hall-1-st-1');

    expect(draftOf()).toEqual({
      show: show(11),
      hallId: 'hall-1',
      showtimeId: 'hall-1-st-1',
      seat: null,
    });
  });

  it('resetPurchaseDraft clears the draft but keeps the catalog cache', () => {
    stubTicketsApi(api, { cinemas: () => ({ cinemas: [cinema()] }) });
    store.dispatch(setCinemas([cinema()]));
    startTicketPurchase(show(11));
    selectPurchaseHall('hall-1');

    resetPurchaseDraft();

    expect(draftOf()).toEqual({
      show: null,
      hallId: null,
      showtimeId: null,
      seat: null,
    });
    expect(store.getState().ticketPurchase.cinemas).toEqual([cinema()]);
  });

  it('clearTicketPurchase drops draft and catalog — the user-switch seam', () => {
    store.dispatch(setCinemas([cinema()]));
    startTicketPurchase(show(11));

    store.dispatch(clearTicketPurchase());

    expect(draftOf()).toEqual({
      show: null,
      hallId: null,
      showtimeId: null,
      seat: null,
    });
    expect(store.getState().ticketPurchase.cinemas).toBeNull();
  });
});

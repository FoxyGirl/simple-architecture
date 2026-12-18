import { beforeEach, describe, expect, it } from 'vitest';

import { store } from '~/store';
import {
  applyPurchaseHall,
  applyPurchaseShowtime,
  beginTicketPurchase,
  clearTicketPurchase,
  selectPurchaseHallId,
  selectPurchaseSeats,
  selectPurchaseShow,
  selectPurchaseShowtimeId,
  togglePurchaseSeat,
} from '~/store/ticketPurchase';

import type { Show } from '~/types/show';

import { startTicketPurchase } from '../startTicketPurchase';

const show = (id: number): Show =>
  ({ id, name: `Show ${id}`, genres: ['Drama'] }) as Show;

describe('startTicketPurchase', () => {
  beforeEach(() => {
    store.dispatch(clearTicketPurchase());
  });

  it('stores the show and drops a previous draft', () => {
    store.dispatch(beginTicketPurchase(show(11)));
    store.dispatch(applyPurchaseHall('hall-1'));
    store.dispatch(applyPurchaseShowtime('hall-1-st-2'));
    store.dispatch(togglePurchaseSeat({ row: 'C', number: 7 }));

    startTicketPurchase(show(12));

    expect(selectPurchaseShow(store.getState())).toEqual(show(12));
    expect(selectPurchaseHallId(store.getState())).toBeNull();
    expect(selectPurchaseShowtimeId(store.getState())).toBeNull();
    expect(selectPurchaseSeats(store.getState())).toEqual([]);
  });
});

import { beforeEach, describe, expect, it } from 'vitest';

import { store } from '~/store';
import {
  clearTicketPurchase,
  selectPurchaseHallId,
  selectPurchaseSeats,
  selectPurchaseShow,
  selectPurchaseShowtimeId,
} from '~/store/ticketPurchase';
import type { Show } from '~/types/show';

import { selectPurchaseHall } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseHall';
import { selectPurchaseShowtime } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseShowtime';
import { togglePurchaseSeat } from '~/modules/tickets/flows/buyTickets/tasks/togglePurchaseSeat';

import { startTicketPurchase } from '../startTicketPurchase';

const show = (id: number): Show =>
  ({ id, name: `Show ${id}`, genres: ['Drama'] }) as Show;

describe('startTicketPurchase', () => {
  beforeEach(() => {
    store.dispatch(clearTicketPurchase());
  });

  it('stores the show and drops a previous draft', () => {
    startTicketPurchase(show(11));
    selectPurchaseHall('hall-1');
    selectPurchaseShowtime('hall-1-st-2');
    togglePurchaseSeat({ row: 'C', number: 7 });

    startTicketPurchase(show(12));

    expect(selectPurchaseShow(store.getState())).toEqual(show(12));
    expect(selectPurchaseHallId(store.getState())).toBeNull();
    expect(selectPurchaseShowtimeId(store.getState())).toBeNull();
    expect(selectPurchaseSeats(store.getState())).toEqual([]);
  });
});

import { store } from '~/store';
import { beginTicketPurchase } from '~/store/ticketPurchase';
import type { Show } from '~/types/show';

/**
 * Starts a purchase draft for the show: the card's Buy Ticket action runs it
 * before navigating into the wizard, so the first step always finds its show
 * in the store. Any hall, showtime or seat of an earlier draft is dropped.
 */
export const startTicketPurchase = (show: Show): void => {
  store.dispatch(beginTicketPurchase(show));
};

import { store } from '~/store';
import { applyPurchaseShowtime } from '~/store/ticketPurchase';

/**
 * Records the showtime chosen on the wizard's second step; a seat picked
 * before is dropped, so the draft never keeps a seat of another showtime.
 */
export const selectPurchaseShowtime = (showtimeId: string): void => {
  store.dispatch(applyPurchaseShowtime(showtimeId));
};

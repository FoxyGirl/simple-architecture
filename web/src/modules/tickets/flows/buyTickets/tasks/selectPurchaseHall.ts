import { store } from '~/store';
import { applyPurchaseHall } from '~/store/ticketPurchase';

/**
 * Records the hall chosen on the flow's first step; the showtime and seat
 * of a previous pass are dropped, so the draft never mixes halls.
 */
export const selectPurchaseHall = (hallId: string): void => {
  store.dispatch(applyPurchaseHall(hallId));
};

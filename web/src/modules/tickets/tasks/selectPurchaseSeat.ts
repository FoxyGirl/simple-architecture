import { store } from '~/store';
import { applyPurchaseSeat } from '~/store/ticketPurchase';
import type { SeatRef } from '~/types/tickets';

/** Records the seat chosen on the wizard's third step — the last selection
 * before the summary. */
export const selectPurchaseSeat = (seat: SeatRef): void => {
  store.dispatch(applyPurchaseSeat(seat));
};

import { store } from '~/store';
import { togglePurchaseSeat as toggleSeat } from '~/store/ticketPurchase';

import type { SeatRef } from '~/types/tickets';

/** Toggles the seat chosen on the flow's third step — a fresh address joins
 * the draft's seat list, a repeated one leaves it. */
export const togglePurchaseSeat = (seat: SeatRef): void => {
  store.dispatch(toggleSeat(seat));
};

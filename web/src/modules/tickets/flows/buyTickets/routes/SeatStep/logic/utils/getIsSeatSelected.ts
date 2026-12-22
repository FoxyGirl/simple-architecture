import type { SeatRef } from '~/types/tickets';

import { isSameSeat } from './isSameSeat';

/** Whether the purchase draft already carries the given seat. */
export const getIsSeatSelected = (
  selectedSeats: SeatRef[],
  seat: SeatRef,
): boolean => selectedSeats.some((selected) => isSameSeat(selected, seat));

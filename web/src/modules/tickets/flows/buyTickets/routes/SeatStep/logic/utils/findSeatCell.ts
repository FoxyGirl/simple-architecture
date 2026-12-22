import type { SeatCell, SeatRef } from '~/types/tickets';

import { isSameSeat } from './isSameSeat';

/**
 * The hall-map cell a seat reference addresses — `undefined` when the map
 * is not loaded yet or holds no such seat.
 */
export const findSeatCell = (
  seats: SeatCell[] | null,
  seat: SeatRef,
): SeatCell | undefined => seats?.find((entry) => isSameSeat(entry, seat));

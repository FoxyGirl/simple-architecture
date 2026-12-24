import type { SeatRef } from '~/types/tickets';

/** Do two seat references address the same seat (row letter + number)? */
export const isSameSeat = (seat: SeatRef, other: SeatRef): boolean =>
  seat.row === other.row && seat.number === other.number;

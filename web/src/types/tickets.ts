/** The ticket-purchase wire shapes (PRD 017): they mirror the backend
 * `server/routes/tickets` envelopes — the hardcoded cinema catalog and the
 * signed-in user's stored purchases. */

import type { Show } from './show';

/** One screening of a hall: an ISO start and its display label. */
export type Showtime = {
  id: string;
  hallId: string;
  startsAt: string;
  label: string;
};

/** A cinema hall with its geometry, perks and showtimes. */
export type Cinema = {
  id: string;
  name: string;
  rows: number;
  seatsPerRow: number;
  features: string[];
  showtimes: Showtime[];
};

/** A seat address: the row letter and the 1-based seat number in it. */
export type SeatRef = {
  row: string;
  number: number;
};

/** One seat of a hall's map with its availability. */
export type SeatCell = SeatRef & {
  occupied: boolean;
};

/** The `GET /api/cinemas/:hallId/seats` envelope. */
export type SeatMap = {
  hallId: string;
  seats: SeatCell[];
};

/** A stored purchase: the show snapshot plus the chosen screening and seats. */
export type Ticket = {
  id: string;
  show: Show;
  hallId: string;
  hallName: string;
  showtimeId: string;
  startsAt: string;
  showtimeLabel: string;
  seats: SeatRef[];
  purchasedAt: string;
};

/** The `GET /api/cinemas` envelope. */
export type CinemasResponse = {
  cinemas: Cinema[];
};

/** The `GET /api/tickets` envelope: one email's tickets, soonest first. */
export type TicketsList = {
  tickets: Ticket[];
};

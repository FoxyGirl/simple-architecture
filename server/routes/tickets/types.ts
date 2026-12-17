import type { Show } from '@server/types';

/**
 * The ticket-purchase wire shapes (PRD 017). The catalog is hardcoded on the
 * backend — halls carry their showtimes, and the seat map derives from the
 * hall geometry plus a hardcoded occupied set; purchases store a
 * self-contained snapshot (hall name, showtime label) so the list endpoint
 * never joins against the catalog.
 */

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

/** One seat of a hall's map with its hardcoded availability. */
export type SeatCell = SeatRef & {
  occupied: boolean;
};

/** The full seat map of one hall. */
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

/** The `GET /api/tickets` envelope: one email's tickets, soonest first. */
export type TicketsList = {
  tickets: Ticket[];
};

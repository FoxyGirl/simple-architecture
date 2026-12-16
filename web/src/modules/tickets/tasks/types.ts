import type { STATUS } from '~/constants';
import type { Cinema, SeatCell, Ticket } from '~/types/tickets';

/** The outcome of a `fetchCinemas` run: the hall list, or the message the
 * request layer reported. The Entity mirrors both. */
export type CinemasFetchResult =
  | { status: typeof STATUS.SUCCESS; cinemas: Cinema[] }
  | { status: typeof STATUS.ERROR; message: string };

/** The outcome of a `fetchHallSeats` run: one hall's seat map, or the
 * message the request layer reported. */
export type SeatMapFetchResult =
  | { status: typeof STATUS.SUCCESS; hallId: string; seats: SeatCell[] }
  | { status: typeof STATUS.ERROR; message: string };

/** The outcome of a `purchaseTicket` run: the created ticket the backend
 * answered, or the message it rejected the purchase with. */
export type TicketPurchaseResult =
  | { status: typeof STATUS.SUCCESS; ticket: Ticket }
  | { status: typeof STATUS.ERROR; message: string };

/** The outcome of a `fetchMyTickets` run: the user's ticket list verbatim,
 * or the message the request layer reported. */
export type MyTicketsFetchResult =
  | { status: typeof STATUS.SUCCESS; tickets: Ticket[] }
  | { status: typeof STATUS.ERROR; message: string };

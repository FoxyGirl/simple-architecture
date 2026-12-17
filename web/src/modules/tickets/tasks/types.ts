import type { STATUS } from '~/constants';
import type { Ticket } from '~/types/tickets';

/** The outcome of a `fetchMyTickets` run: the user's ticket list verbatim,
 * or the message the request layer reported. */
export type MyTicketsFetchResult =
  | { status: typeof STATUS.SUCCESS; tickets: Ticket[] }
  | { status: typeof STATUS.ERROR; message: string };

import type { Ticket } from '~/types/tickets';

/**
 * The My Tickets Entity state: the backend-owned list of the signed-in
 * user's purchases (null before the first successful fetch) and the message
 * of the last failed fetch. The backend owns the storage; the client mirrors
 * it verbatim and holds no authoritative data. Loading flags and the
 * decision whether the message becomes a panel or a toast stay with the
 * Presenters. `clearTickets` restores this empty state on sign-in, logout
 * and a failed boot restore, so no tickets of a previous user survive a
 * user switch.
 */
export type TicketsState = {
  tickets: Ticket[] | null;
  error: string | null;
};

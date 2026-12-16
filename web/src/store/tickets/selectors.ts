import type { RootState } from '../types';
import type { TicketsState } from './types';

/** The signed-in user's purchased tickets, or null before the first fetch. */
export const selectMyTickets = (state: RootState): TicketsState['tickets'] =>
  state.tickets.tickets;

/** The message of the last failed My Tickets fetch, if any. */
export const selectMyTicketsError = (state: RootState): string | null =>
  state.tickets.error;

/** Whether the My Tickets list has been fetched at least once. */
export const selectMyTicketsHasLoaded = (state: RootState): boolean =>
  state.tickets.tickets !== null;

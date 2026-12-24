import type { Ticket } from './types';

// The in-memory ticket storage required by the PRD: a plain object keyed by
// the normalized email, each value the list of that user's purchases in
// insertion order. It lives in the server process memory — lost on restart,
// not shared between instances (the same guarantee as favorites and
// sessions). Exported so the app-level suites can reset it between cases
// (the same seam as `favoritesByEmail`); the routes only touch it through
// the helpers below.
export const ticketsByEmail: Record<string, Ticket[]> = {};

/** Append a purchase to that email's list. */
export const addTicket = (email: string, ticket: Ticket): void => {
  (ticketsByEmail[email] ??= []).push(ticket);
};

/**
 * The email's purchases ordered by showtime (soonest first), independent of
 * the purchase order; an unknown email yields an empty list.
 */
export const getTickets = (email: string): Ticket[] =>
  [...(ticketsByEmail[email] ?? [])].sort((a, b) =>
    a.startsAt.localeCompare(b.startsAt),
  );

/** Empty every email's list — the suites' stand-in for a server restart. */
export const resetTickets = (): void => {
  for (const email of Object.keys(ticketsByEmail)) {
    delete ticketsByEmail[email];
  }
};

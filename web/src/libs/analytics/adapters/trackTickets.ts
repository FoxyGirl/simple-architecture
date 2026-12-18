import type { TrackedShow } from '../types';

import { ANALYTICS_EVENT } from './events';
import { track } from './trackCore';

/** The seat address the seat event carries: the row label and the number. */
type TrackedSeat = { row: string; number: number };

/** The ticket a completed purchase produced: the screening and seats snapshot
 * the viewer describes. */
type TrackedTicket = {
  show: TrackedShow;
  hallName: string;
  showtimeLabel: string;
  seats: TrackedSeat[];
};

/**
 * The buy-ticket flow was started from a show's action; `requiresSignIn`
 * marks the guest detour through the sign-in page before the flow resumes.
 */
export const trackTicketFlowStart = (
  show: TrackedShow,
  requiresSignIn: boolean,
): void =>
  track(ANALYTICS_EVENT.TICKET_FLOW_START, {
    showId: show.id,
    showName: show.name,
    requiresSignIn,
  });

/** A hall was chosen on the flow's first step. */
export const trackTicketHallSelect = (hallId: string, hallName: string): void =>
  track(ANALYTICS_EVENT.TICKET_HALL_SELECT, { hallId, hallName });

/** A showtime was chosen on the flow's second step. */
export const trackTicketShowtimeSelect = (
  hallName: string,
  showtimeId: string,
  showtimeLabel: string,
): void =>
  track(ANALYTICS_EVENT.TICKET_SHOWTIME_SELECT, {
    hallName,
    showtimeId,
    showtimeLabel,
  });

/**
 * A seat was toggled on the flow's third step; `selected` is the new state
 * and `seatCount` the selection size after the toggle.
 */
export const trackTicketSeatSelect = (
  seat: TrackedSeat,
  selected: boolean,
  seatCount: number,
): void =>
  track(ANALYTICS_EVENT.TICKET_SEAT_SELECT, {
    seat: `${seat.row}${seat.number}`,
    selected,
    seatCount,
  });

/** A purchase attempt failed; carries the backend message for the viewer. */
export const trackTicketPurchaseError = (
  message: string,
  show: TrackedShow,
  ticketCount: number,
): void =>
  track(ANALYTICS_EVENT.TICKET_PURCHASE_ERROR, {
    message,
    showId: show.id,
    showName: show.name,
    ticketCount,
  });

/** A purchase was confirmed; carries the show, screening and every seat. */
export const trackTicketPurchased = (ticket: TrackedTicket): void =>
  track(ANALYTICS_EVENT.TICKET_PURCHASED, {
    showId: ticket.show.id,
    showName: ticket.show.name,
    hallName: ticket.hallName,
    showtimeLabel: ticket.showtimeLabel,
    seats: ticket.seats.map((seat) => `${seat.row}${seat.number}`).join(', '),
    ticketCount: ticket.seats.length,
  });

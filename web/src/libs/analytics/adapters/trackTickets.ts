import type { TrackedShow } from '../types';

import { ANALYTICS_EVENT } from './events';
import { track } from './trackCore';

/** The seat address the seat events carry: the row label and the number. */
type TrackedSeat = { row: string; number: number };

/** The show identity every funnel event carries, so the backend can
 * attribute the event to a concrete purchase attempt. */
type WithTrackedShow = { show: TrackedShow };

/** The screening a funnel event describes: show identity and labels. */
type TrackedScreening = WithTrackedShow & {
  hallName: string;
  showtimeLabel: string;
};

/** The ticket a completed purchase produced: screening and seats snapshot. */
type TrackedTicket = TrackedScreening & { seats: TrackedSeat[] };

/** The show identity fields of one funnel payload. */
const showPayload = (show: TrackedShow): Record<string, unknown> => ({
  showId: show.id,
  showName: show.name,
});

/** The flow was started; `requiresSignIn` marks the guest sign-in detour. */
export const trackTicketFlowStart = (
  show: TrackedShow,
  requiresSignIn: boolean,
): void =>
  track(ANALYTICS_EVENT.TICKET_FLOW_START, {
    ...showPayload(show),
    requiresSignIn,
  });

/** A hall was chosen on the flow's first step. */
export const trackTicketHallSelect = ({
  show,
  hallId,
  hallName,
}: WithTrackedShow & {
  hallId: string;
  hallName: string;
}): void =>
  track(ANALYTICS_EVENT.TICKET_HALL_SELECT, {
    ...showPayload(show),
    hallId,
    hallName,
  });

/** A showtime was chosen on the flow's second step. */
export const trackTicketShowtimeSelect = ({
  show,
  hallName,
  showtimeId,
  showtimeLabel,
}: TrackedScreening & { showtimeId: string }): void =>
  track(ANALYTICS_EVENT.TICKET_SHOWTIME_SELECT, {
    ...showPayload(show),
    hallName,
    showtimeId,
    showtimeLabel,
  });

/** A seat was toggled on the flow's third step; the payload carries the
 * new `selected` state and the `seatCount` after the toggle. */
export const trackTicketSeatSelect = ({
  show,
  seat,
  selected,
  seatCount,
}: WithTrackedShow & {
  seat: TrackedSeat;
  selected: boolean;
  seatCount: number;
}): void =>
  track(ANALYTICS_EVENT.TICKET_SEAT_SELECT, {
    ...showPayload(show),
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
    ...showPayload(show),
    ticketCount,
  });

/** The complete-draft arrival at the Summary step, before the outcome. */
export const trackTicketSummaryOpen = ({
  show,
  hallName,
  showtimeLabel,
  seatCount,
}: TrackedScreening & { seatCount: number }): void =>
  track(ANALYTICS_EVENT.TICKET_SUMMARY_OPEN, {
    ...showPayload(show),
    hallName,
    showtimeLabel,
    seatCount,
  });

/** A purchase was confirmed; carries the show, screening and every seat. */
export const trackTicketPurchased = (ticket: TrackedTicket): void =>
  track(ANALYTICS_EVENT.TICKET_PURCHASED, {
    ...showPayload(ticket.show),
    hallName: ticket.hallName,
    showtimeLabel: ticket.showtimeLabel,
    seats: ticket.seats.map((seat) => `${seat.row}${seat.number}`).join(', '),
    ticketCount: ticket.seats.length,
  });

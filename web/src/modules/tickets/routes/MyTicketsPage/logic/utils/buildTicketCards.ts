import type { SeatRef, Ticket } from '~/types/tickets';

import type { TicketCardModel } from '../../types';

import { getIsPastVisit } from './getIsPastVisit';

const formatPurchasedDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

const formatSeat = (seat: SeatRef): string =>
  `Row ${seat.row} · Seat ${seat.number}`;

/**
 * Narrows the backend-owned tickets to the fields the card renders. The
 * mapping stays in the Presenter layer, so the View composes prepared models
 * and never formats the raw payload. Every card is stamped with `isPast`
 * against the given clock, so the page can later split upcoming and past
 * visits without re-reading the raw showtime.
 */
export const buildTicketCards = (
  tickets: Ticket[],
  now: number,
): TicketCardModel[] =>
  tickets.map((ticket) => ({
    id: ticket.id,
    showName: ticket.show.name,
    posterUrl: ticket.show.image?.medium ?? null,
    hallName: ticket.hallName,
    showtimeLabel: ticket.showtimeLabel,
    seatLabel: ticket.seats.map(formatSeat).join(', '),
    code: `#TKT-${ticket.id.replaceAll('-', '').slice(0, 5).toUpperCase()}`,
    purchasedLabel: `Purchased ${formatPurchasedDate(ticket.purchasedAt)}`,
    isPast: getIsPastVisit({ startsAt: ticket.startsAt, now }),
  }));

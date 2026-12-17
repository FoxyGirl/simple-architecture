import type { Ticket } from '~/types/tickets';

import type { TicketCardModel } from '../../types';

const formatPurchasedDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

/**
 * Narrows the backend-owned tickets to the fields the card renders. The
 * mapping stays in the Presenter layer, so the View composes prepared models
 * and never formats the raw payload.
 */
export const buildTicketCards = (tickets: Ticket[]): TicketCardModel[] =>
  tickets.map((ticket) => ({
    id: ticket.id,
    showName: ticket.show.name,
    posterUrl: ticket.show.image?.medium ?? null,
    hallName: ticket.hallName,
    showtimeLabel: ticket.showtimeLabel,
    seatLabel: `Row ${ticket.seat.row} · Seat ${ticket.seat.number}`,
    code: `#TKT-${ticket.id.replaceAll('-', '').slice(0, 5).toUpperCase()}`,
    purchasedLabel: `Purchased ${formatPurchasedDate(ticket.purchasedAt)}`,
  }));

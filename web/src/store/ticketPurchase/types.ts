import type { Show } from '~/types/show';
import type { Cinema, SeatCell, SeatRef } from '~/types/tickets';

/** The in-progress purchase: the show snapshot plus the selections made so
 * far, in wizard order. Every later selection nulls the steps after it, so
 * the draft never carries a showtime without a hall or a seat without a
 * showtime. */
export type TicketPurchaseDraft = {
  show: Show | null;
  hallId: string | null;
  showtimeId: string | null;
  seat: SeatRef | null;
};

/**
 * The ticket-purchase Entity state: the wizard draft plus the catalog cache
 * (the hall list and one seat map per fetched hall) with the message of the
 * last failed catalog request. The backend owns the catalog and the
 * purchases; the client mirrors what it fetched and holds no authoritative
 * data. Loading flags and the decision whether an error message becomes a
 * panel or a toast stay with the Presenters. `clearTicketPurchase` restores
 * this empty state on logout and a failed boot restore, so neither a draft
 * nor a cached catalog of a previous user survives a user switch; sign-in
 * keeps the guest-started draft so the `/login` detour can resume the
 * purchase wizard.
 */
export type TicketPurchaseState = {
  draft: TicketPurchaseDraft;
  cinemas: Cinema[] | null;
  cinemasError: string | null;
  seatMaps: Record<string, SeatCell[]>;
  seatMapError: string | null;
};

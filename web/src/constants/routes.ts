/** The Home route path: the HomePage mirrors the shows selection under it. */
export const HOME_PATH = '/';

/** The Favorites route path: the store seeds its page from it on boot, and
 * the FavoritesPage mirrors its page under it. */
export const FAVORITES_PATH = '/favorites';

/** The Sign In route path: the account bar navigates to it and the route
 * guard reads it. */
export const LOGIN_PATH = '/login';

/** The My Tickets route path: the signed-in user's upcoming visits. */
export const TICKETS_PATH = '/tickets';

/** The ticket-purchase flow base path: the step routes nest under it as
 * `/buy-ticket/:showId/hall|showtime|seat|summary`. */
export const BUY_TICKET_PATH = '/buy-ticket';

/**
 * The ticket-purchase flow's step segments, in flow order. The values are
 * the route segments nested under `BUY_TICKET_PATH`; the shared path builder
 * and the flow's step indicator both derive from them.
 */
export const BUY_TICKET_STEP = {
  HALL: 'hall',
  SHOWTIME: 'showtime',
  SEAT: 'seat',
  SUMMARY: 'summary',
} as const;

/** The union of the purchase-flow steps, derived from the constant. */
export type BuyTicketStep =
  (typeof BUY_TICKET_STEP)[keyof typeof BUY_TICKET_STEP];

/** The AdminPage route path: feature-flag management. Signed-in users can
 * read and toggle flags; the page adds the admin-only write controls. */
export const ADMIN_PATH = '/admin-panel';

/** The AnalyticsPage route path: the event viewer. Signed-in users whose
 * email contains `admin` (any case) can open it; everyone else is guarded
 * out client-side and the backend answers them with 403. */
export const ANALYTICS_PATH = '/analytics';

/** The AnalyticsTicketsPage route path: the ticket purchase funnel. Viewing
 * needs a signed-in email containing `admin` (any case) and the buy-ticket
 * flag on; the page itself redirects Home while the flag is off. */
export const ANALYTICS_TICKETS_PATH = '/analytics/tickets';

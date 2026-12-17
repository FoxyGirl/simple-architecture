/** The unfiltered genre default: the "All genres" chip and the absence of a
 * `genre` filter. */
export const ALL_GENRES = 'All genres';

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

/** The ticket-purchase wizard base path: the step routes nest under it as
 * `/buy-ticket/:showId/hall|showtime|seat|summary`. */
export const BUY_TICKET_PATH = '/buy-ticket';

/**
 * The ticket-purchase wizard's step segments, in wizard order. The values are
 * the route segments nested under `BUY_TICKET_PATH`; the shared path builder
 * and the wizard's step indicator both derive from them.
 */
export const BUY_TICKET_STEP = {
  HALL: 'hall',
  SHOWTIME: 'showtime',
  SEAT: 'seat',
  SUMMARY: 'summary',
} as const;

/** The union of the wizard steps, derived from the constant. */
export type BuyTicketStep =
  (typeof BUY_TICKET_STEP)[keyof typeof BUY_TICKET_STEP];

/** The AdminPage route path: feature-flag management. Signed-in users can
 * read and toggle flags; the page adds the admin-only write controls. */
export const ADMIN_PATH = '/admin-panel';

/** The AnalyticsPage route path: the event viewer. Signed-in users whose
 * email contains `admin` (any case) can open it; everyone else is guarded
 * out client-side and the backend answers them with 403. */
export const ANALYTICS_PATH = '/analytics';

/**
 * The status vocabulary shared by every Task result and page presenter: a
 * Task sets one on the outcome it returns, presenters compare it to branch.
 * `'idle'` is the empty-selection outcome, `'aborted'` a superseded request;
 * `'loading'` only ever appears as a page presentation status.
 */
export const STATUS = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
  ABORTED: 'aborted',
} as const;

/**
 * The server push-message types the app subscribes to: the wire event names
 * shared by the boot `eventTypes` configuration and the message routing.
 */
export const SERVER_MESSAGE_TYPE = {
  FLAGS: 'flags',
} as const;

/**
 * The analytics identity attribution vocabulary (PRD 015): `USER` for the
 * session email, `ANONYMOUS` for the client-stamped visitor id. The values
 * are the backend's wire contract — the server mirrors them in its own
 * `ANALYTICS_USER_KIND`.
 */
export const ANALYTICS_USER_KIND = {
  USER: 'user',
  ANONYMOUS: 'anonymous',
} as const;

/** The union of the identity kinds, derived from the constant. */
export type AnalyticsUserKind =
  (typeof ANALYTICS_USER_KIND)[keyof typeof ANALYTICS_USER_KIND];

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

/**
 * The ticket purchase funnel vocabulary (PRD 020), in funnel order. The
 * values are the backend's wire contract — the server mirrors them in its
 * own `FUNNEL_STAGE`; the viewer labels and rows are built from them.
 */
export const FUNNEL_STAGE = {
  FLOW_START: 'flow_start',
  HALL_SELECT: 'hall_select',
  SHOWTIME_SELECT: 'showtime_select',
  SEAT_SELECT: 'seat_select',
  SUMMARY_OPEN: 'summary_open',
  PURCHASED: 'purchased',
} as const;

/** The union of the funnel stages, derived from the constant. */
export type FunnelStage = (typeof FUNNEL_STAGE)[keyof typeof FUNNEL_STAGE];

/** The outcome an attempt resolves to; purchased > error > abandoned. */
export const FUNNEL_OUTCOME = {
  PURCHASED: 'purchased',
  ERROR: 'error',
  ABANDONED: 'abandoned',
} as const;

/** The union of the funnel outcomes, derived from the constant. */
export type FunnelOutcome =
  (typeof FUNNEL_OUTCOME)[keyof typeof FUNNEL_OUTCOME];

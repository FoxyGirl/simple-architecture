/**
 * The analytics identity attribution vocabulary (PRD 015): every stored
 * event and every viewer summary names its identity kind through these
 * constants — `USER` for the session email, `ANONYMOUS` for the
 * client-stamped visitor id. The values are the wire contract; the
 * frontend mirrors them in its own `ANALYTICS_USER_KIND`.
 */
export const ANALYTICS_USER_KIND = {
  USER: 'user',
  ANONYMOUS: 'anonymous',
} as const;

/**
 * The ticket purchase funnel vocabulary (PRD 020): the stage names the
 * aggregate counts, in funnel order. The values are the wire contract; the
 * frontend mirrors them for its funnel page.
 */
export const FUNNEL_STAGE = {
  FLOW_START: 'flow_start',
  HALL_SELECT: 'hall_select',
  SHOWTIME_SELECT: 'showtime_select',
  SEAT_SELECT: 'seat_select',
  SUMMARY_OPEN: 'summary_open',
  PURCHASED: 'purchased',
} as const;

/** The outcome an attempt resolves to; purchased > error > abandoned. */
export const FUNNEL_OUTCOME = {
  PURCHASED: 'purchased',
  ERROR: 'error',
  ABANDONED: 'abandoned',
} as const;

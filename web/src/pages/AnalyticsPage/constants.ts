/**
 * The accent kinds of the viewer Timeline: every catalog event maps onto one
 * of them (the canvas legend), and foreign names fall back to `unknown`. The
 * View reads the kind only through the prepared class maps of the Timeline.
 */
export const EVENT_KIND = {
  BROWSING: 'browsing',
  SEARCH: 'search',
  FAVORITES: 'favorites',
  ACCOUNT: 'account',
  FLAGS: 'flags',
  UNKNOWN: 'unknown',
} as const;

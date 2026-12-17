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

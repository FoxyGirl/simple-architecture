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

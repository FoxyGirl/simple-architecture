/**
 * The feature-flag names the app reads through `useFeatureFlag`. The
 * backend seeds and serves exactly these flags; its storage is the source
 * of the wire names (`server/routes/feature-flags/storage.ts`).
 */
export const FEATURE_FLAG = {
  NEON_CARDS: 'isNeonCardsEnabled',
  SHOW_DETAILS: 'isShowDetailsEnabled',
  BUY_TICKET: 'isBuyTicketEnabled',
} as const;

/** The union of the flag names, derived from the constant. */
export type FeatureFlag = (typeof FEATURE_FLAG)[keyof typeof FEATURE_FLAG];

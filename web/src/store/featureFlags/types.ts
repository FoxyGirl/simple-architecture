/**
 * The backend feature-flag map: one shared object mapping a flag name to its
 * boolean value. Every feature-flags endpoint — the list read and every
 * mutation — answers with this shape, so the Entity mirrors it verbatim.
 */
export type FeatureFlags = Record<string, boolean>;

/**
 * The feature-flags Entity state: the last flag object the backend served,
 * stored verbatim — the backend owns the flag list. `null` until the first
 * successful load. No presentation state and no URL mirror: the flag list has
 * no selection to persist.
 */
export type FeatureFlagsState = {
  flags: FeatureFlags | null;
};

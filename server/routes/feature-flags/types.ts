/**
 * The feature-flag object served by the `/api/feature-flags` routes: feature
 * name (non-empty string) -> enabled boolean. One global list per server
 * process, shared by every client (PRD 011).
 */
export type FeatureFlags = Record<string, boolean>;

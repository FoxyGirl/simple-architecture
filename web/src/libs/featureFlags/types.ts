/**
 * The full flag map the backend delivers: feature name -> enabled boolean.
 * The store replaces its snapshot with it verbatim — the backend owns the
 * list.
 */
export type FeatureFlags = Record<string, boolean>;

/** Notified whenever an applied snapshot replaces the state. */
export type FeatureFlagsListener = () => void;

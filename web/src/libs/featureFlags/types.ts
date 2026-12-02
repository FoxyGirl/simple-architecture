/**
 * The full flag map the backend streams: feature name -> enabled boolean. The
 * SSE `flags` event carries exactly this object, and the store replaces its
 * snapshot with it verbatim — the backend owns the list.
 */
export type FeatureFlags = Record<string, boolean>;

/** Notified whenever the stream replaces the snapshot. */
export type FeatureFlagsListener = () => void;

/** The part of a stream event the core reads: the `flags` event's data. */
export type FeatureFlagStreamEvent = {
  data: string;
};

/**
 * The minimum the core needs from an EventSource-like transport. Keeping the
 * shape minimal lets the library run on the browser's auto-reconnecting
 * `EventSource` and on a plain fake in tests, with no DOM types leaking into
 * the core's contract.
 */
export type FeatureFlagEventSource = {
  addEventListener: (
    type: 'flags',
    listener: (event: FeatureFlagStreamEvent) => void,
  ) => void;
  close: () => void;
};

/** Builds the transport for a stream URL — the injectable test seam. */
export type CreateFeatureFlagEventSource = (
  url: string,
) => FeatureFlagEventSource;

/** The resolved library configuration: stream URL plus transport factory. */
export type FeatureFlagsConfig = {
  url: string;
  createEventSource: CreateFeatureFlagEventSource;
};

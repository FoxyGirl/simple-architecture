/**
 * One queued analytics event: the catalog `name`, an arbitrary JSON-able
 * `payload` (garbage normalizes to `{}`) and the optional opaque
 * `anonymousId` attribution stamp. The lib never interprets the stamp — it
 * travels verbatim on the wire entry so the ingest endpoint can attribute
 * the event; the app domain decides its value at track time (PRD 015:
 * attribution is stamped when the event is tracked, not when it is sent).
 */
export type AnalyticsEvent = {
  name: string;
  payload: Record<string, unknown>;
  anonymousId?: string;
};

/**
 * The minimal contract the flush path needs from a network transport — the
 * injectable test seam: suite fakes record batches without touching the
 * network, while the default transport POSTs `{ events }` as JSON. Thrown
 * and rejected errors alike are swallowed by the flush path: a failed batch
 * is dropped, never retried, and never surfaces to consumers.
 */
export type AnalyticsTransport = (
  url: string,
  events: AnalyticsEvent[],
) => Promise<void>;

/**
 * The resolved library configuration. The defaults are inert and
 * app-agnostic: the empty `endpoint` disables every send path (events
 * queue but never leave), the empty `baseUrl` keeps the ingest URL
 * same-origin relative, and the app composes the real values once at boot
 * through `configureAnalytics` — the lib itself never reads
 * `import.meta.env`. `flushThreshold` and `flushIntervalMs` drive the
 * batching; `maxQueueSize` bounds the queue (the oldest events are evicted
 * on overflow) and defaults to the server's per-batch limit so one full
 * drain is always an acceptable batch.
 */
export type AnalyticsConfig = {
  baseUrl: string;
  endpoint: string;
  flushIntervalMs: number;
  flushThreshold: number;
  /**
   * The injected attribution reader: returns the signed-in session email or
   * `null` while the visitor is anonymous. The app composes it at boot from
   * its own store (`() => selectSessionEmail(store.getState())`), so the lib
   * never imports the store or Redux. Defaults to `() => null` — every event
   * stays anonymous until the app injects a real reader.
   */
  getSessionEmail: () => string | null;
  maxQueueSize: number;
  transport: AnalyticsTransport;
};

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
 * app-agnostic: the empty `endpoint` keeps every send path disabled (events
 * queue but never leave) until the app composes the real value once at boot
 * through `configureAnalytics` — an explicitly empty endpoint is rejected,
 * so the empty default only ever means "not composed yet". The empty
 * `baseUrl` keeps the ingest URL same-origin relative, and the lib itself
 * never reads `import.meta.env`.
 *
 * `flushThreshold` and `flushIntervalMs` drive the batching; `maxQueueSize`
 * bounds the queue and doubles as the overflow-flush trigger (see the field
 * docs). All three MUST be integers >= 1 (`configureAnalytics` throws
 * otherwise); a `flushThreshold` above `maxQueueSize` is allowed and simply
 * lets the overflow flush do the work.
 */
export type AnalyticsConfig = {
  baseUrl: string;
  /** The ingest path; empty only in the pre-boot default (never configurable). */
  endpoint: string;
  /** The interval-flush cadence in milliseconds; an integer >= 1. */
  flushIntervalMs: number;
  /** The batch size that triggers an immediate flush; an integer >= 1. */
  flushThreshold: number;
  /**
   * The injected attribution reader: returns the signed-in session email or
   * `null` while the visitor is anonymous. The app composes it at boot from
   * its own store (`() => selectSessionEmail(store.getState())`), so the lib
   * never imports the store or Redux. Defaults to `() => null` — every event
   * stays anonymous until the app injects a real reader.
   */
  getSessionEmail: () => string | null;
  /**
   * The queue bound and the overflow-flush trigger; an integer >= 1 that
   * defaults to the server's per-batch limit so one full drain is always an
   * acceptable batch. A full queue is flushed before the next event is
   * appended, and while the endpoint is empty (nothing is deliverable) the
   * incoming event is dropped instead — the queue never grows past the bound
   * and no queued event is ever evicted.
   */
  maxQueueSize: number;
  transport: AnalyticsTransport;
};

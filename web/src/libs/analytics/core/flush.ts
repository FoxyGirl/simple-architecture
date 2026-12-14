import { getAnalyticsConfig } from './configure';
import { drainEvents } from './queue';

// The flush plumbing the lib owns: the interval timer, the explicit flush
// through the configured transport and the `pagehide` -> beacon-transport
// path. Every network detail lives behind the injected transports (the app
// wires them to the api lib at boot). Every send is fire-and-forget:
// transport errors are swallowed, a failed batch is never retried (it is
// already drained) and an empty queue never produces an empty request.
// Outside a browser the pagehide registration is a safe no-op — no
// `window`, nothing crashes.

let flushTimer: ReturnType<typeof setInterval> | null = null;
let pagehideRegistered = false;

/** Stops the interval flush; the next tracked event restarts it. */
export const stopFlushTimer = (): void => {
  if (flushTimer !== null) {
    clearInterval(flushTimer);
    flushTimer = null;
  }
};

/**
 * Drains the queue and hands the batch to the configured transport — one
 * request per batch, addressed by the configured endpoint path (the
 * transport resolves the full URL). Inert while the endpoint is empty: the
 * events stay queued and nothing sends. The timer stops on every pass, so a
 * running interval restarts (with the current configuration) on the next
 * tracked event and an inert reset self-heals on the next tick.
 */
export const flushAnalytics = (): void => {
  stopFlushTimer();

  const { endpoint, transport } = getAnalyticsConfig();

  if (endpoint === '') return;

  const events = drainEvents();

  if (events.length === 0) return;

  try {
    void Promise.resolve(transport(endpoint, events)).catch(() => {
      // Fire-and-forget: a failed batch is dropped, never retried.
    });
  } catch {
    // A synchronously throwing transport must not break the caller.
  }
};

/** Starts the interval flush when configured and not already running. */
export const ensureFlushTimer = (): void => {
  const { endpoint, flushIntervalMs } = getAnalyticsConfig();

  if (endpoint === '' || flushTimer !== null) return;

  flushTimer = setInterval(flushAnalytics, flushIntervalMs);
};

// Runs while the page hides: the injected beacon transport (the api lib's
// sendBeaconJson at boot) survives the document teardown, where a fetch
// would not. A refused or unavailable beacon (`false` verdict) falls back
// to the regular transport with the same drained batch — a best effort that
// may or may not leave; a failed fallback drops the batch per the
// fire-and-forget contract.
const handlePagehide = (): void => {
  try {
    const { beaconTransport, endpoint, transport } = getAnalyticsConfig();

    if (endpoint === '') return;

    const events = drainEvents();

    if (events.length === 0) return;

    if (beaconTransport(endpoint, events)) return;

    void Promise.resolve(transport(endpoint, events)).catch(() => {
      // Fire-and-forget: a failed fallback batch is dropped, never retried.
    });
  } catch {
    // The pagehide path must never throw into the browser.
  }
};

/**
 * Registers the `pagehide` listener once (same handler identity, so even a
 * repeat call cannot double-register). Safe no-op outside a browser.
 */
export const ensurePagehideListener = (): void => {
  if (
    pagehideRegistered ||
    typeof window === 'undefined' ||
    typeof window.addEventListener !== 'function'
  ) {
    return;
  }

  window.addEventListener('pagehide', handlePagehide);
  pagehideRegistered = true;
};

import { getAnalyticsConfig } from './configure';
import { drainEvents } from './queue';

// The flush plumbing the lib owns: the interval timer, the explicit flush
// through the configured transport and the `pagehide` -> `sendBeacon` path.
// Every send is fire-and-forget: transport errors are swallowed, a failed
// batch is never retried (it is already drained) and an empty queue never
// produces an empty request. Outside a browser the pagehide registration
// is a safe no-op — no `window`, no `navigator`, nothing crashes.

let flushTimer: ReturnType<typeof setInterval> | null = null;
let pagehideRegistered = false;

/** Stops the interval flush; the next tracked event restarts it. */
export const stopFlushTimer = (): void => {
  if (flushTimer !== null) {
    clearInterval(flushTimer);
    flushTimer = null;
  }
};

const buildIngestUrl = (): string => {
  const { baseUrl, endpoint } = getAnalyticsConfig();

  return `${baseUrl}${endpoint}`;
};

/**
 * Drains the queue and hands the batch to the configured transport — one
 * request per batch. Inert while the endpoint is empty: the events stay
 * queued and nothing sends. The timer stops on every pass, so a running
 * interval restarts (with the current configuration) on the next tracked
 * event and an inert reset self-heals on the next tick.
 */
export const flushAnalytics = (): void => {
  stopFlushTimer();

  const { endpoint, transport } = getAnalyticsConfig();

  if (endpoint === '') return;

  const events = drainEvents();

  if (events.length === 0) return;

  try {
    void Promise.resolve(transport(buildIngestUrl(), events)).catch(() => {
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

const flushViaSendBeacon = (): void => {
  const events = drainEvents();

  if (events.length === 0) return;

  const body = new Blob([JSON.stringify({ events })], {
    type: 'application/json',
  });

  navigator.sendBeacon(buildIngestUrl(), body);
};

// Runs while the page hides: sendBeacon survives the document teardown
// (a fetch would not). Without sendBeacon the best effort falls back to
// the regular transport flush; a refused beacon loses its batch silently
// (the documented fire-and-forget contract).
const handlePagehide = (): void => {
  try {
    if (getAnalyticsConfig().endpoint === '') return;

    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.sendBeacon === 'function'
    ) {
      flushViaSendBeacon();
      return;
    }

    flushAnalytics();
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

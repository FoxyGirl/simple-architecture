import type {
  AnalyticsBeaconTransport,
  AnalyticsConfig,
  AnalyticsTransport,
} from '../types';

import { clearQueue } from './queue';

/**
 * Neutral, app-agnostic defaults (docs/libs.md): the empty endpoint keeps
 * every send path inert — events queue but never leave — until the app
 * composes the real endpoint at boot, so it is a pre-boot state, not a
 * supported mode (`configureAnalytics` rejects an explicitly empty one);
 * both transports are inert no-ops until the app injects the real senders
 * it builds on the api lib (the api config owns the base URL and every
 * network detail); and the queue bound matches the server's per-batch limit
 * so one full drain is always an acceptable batch.
 */
export const DEFAULT_FLUSH_INTERVAL_MS = 5000;
export const DEFAULT_FLUSH_THRESHOLD = 20;
export const DEFAULT_MAX_QUEUE_SIZE = 100;

const inertTransport: AnalyticsTransport = async () => {};
const inertBeaconTransport: AnalyticsBeaconTransport = () => false;

const DEFAULT_CONFIG: AnalyticsConfig = {
  beaconTransport: inertBeaconTransport,
  endpoint: '',
  flushIntervalMs: DEFAULT_FLUSH_INTERVAL_MS,
  flushThreshold: DEFAULT_FLUSH_THRESHOLD,
  getSessionEmail: () => null,
  maxQueueSize: DEFAULT_MAX_QUEUE_SIZE,
  transport: inertTransport,
};

let config: AnalyticsConfig = DEFAULT_CONFIG;

/**
 * Fails loudly on a meaningless batching value (docs/libs.md: configuration
 * input is validated at the seam) — a threshold, a queue bound and an
 * interval in milliseconds are only sensible as integers >= 1. An omitted
 * key keeps its current value and is not checked.
 */
const assertPositiveInt = (name: string, value: number | undefined): void => {
  if (value === undefined) return;

  if (!Number.isInteger(value) || value < 1) {
    throw new Error(`configureAnalytics: ${name} must be an integer >= 1`);
  }
};

/**
 * Override the analytics configuration — the composition seam. The app
 * supplies the ingest endpoint, both transports (built on the api lib) and
 * the session-email reader once at boot in `main.tsx`; suites inject the
 * fake transports through the same call. Throws on an explicitly empty
 * endpoint (the empty default is the pre-boot inert state, never a
 * configured one) and on a non-positive batching value. A changed
 * `flushIntervalMs` applies from the next timer start (the running interval
 * keeps its previous cadence until it drains).
 */
export const configureAnalytics = (
  overrides: Partial<AnalyticsConfig>,
): void => {
  if (overrides.endpoint !== undefined && overrides.endpoint.trim() === '') {
    throw new Error('configureAnalytics: endpoint must be a non-empty string');
  }

  assertPositiveInt('flushIntervalMs', overrides.flushIntervalMs);
  assertPositiveInt('flushThreshold', overrides.flushThreshold);
  assertPositiveInt('maxQueueSize', overrides.maxQueueSize);

  config = { ...config, ...overrides };
};

/**
 * Restore the inert defaults and empty the queue: after the reset no send
 * path runs and a still-registered interval stops itself on its next tick
 * (it finds the empty endpoint and never sends). The reset seam bypasses the
 * `configureAnalytics` validation on purpose — returning to the pre-boot
 * inert state is exactly what suites need between tests.
 */
export const resetAnalytics = (): void => {
  config = DEFAULT_CONFIG;
  clearQueue();
};

/** Internal getter for the lib's own modules — never in the public barrel. */
export const getAnalyticsConfig = (): AnalyticsConfig => config;

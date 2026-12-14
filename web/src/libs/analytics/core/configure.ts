import type { AnalyticsConfig } from '../types';

import { fetchAnalyticsTransport } from './fetchTransport';
import { clearQueue } from './queue';

/**
 * Neutral, app-agnostic defaults (docs/libs.md): the empty endpoint keeps
 * every send path inert — events queue but never leave — until the app
 * composes the real endpoint at boot; the empty base URL keeps the ingest
 * URL same-origin relative (the Vite dev proxy case); and the queue bound
 * matches the server's per-batch limit so one full drain is always an
 * acceptable batch.
 */
export const DEFAULT_FLUSH_INTERVAL_MS = 5000;
export const DEFAULT_FLUSH_THRESHOLD = 20;
export const DEFAULT_MAX_QUEUE_SIZE = 100;

const DEFAULT_CONFIG: AnalyticsConfig = {
  baseUrl: '',
  endpoint: '',
  flushIntervalMs: DEFAULT_FLUSH_INTERVAL_MS,
  flushThreshold: DEFAULT_FLUSH_THRESHOLD,
  getSessionEmail: () => null,
  maxQueueSize: DEFAULT_MAX_QUEUE_SIZE,
  transport: fetchAnalyticsTransport,
};

let config: AnalyticsConfig = DEFAULT_CONFIG;

/**
 * Override the analytics configuration — the composition seam. The app
 * supplies the base URL, the ingest endpoint and the session-email reader
 * once at boot in `main.tsx`; suites inject the fake transport through the
 * same call. A changed `flushIntervalMs` applies from the next timer start
 * (the running interval keeps its previous cadence until it drains).
 */
export const configureAnalytics = (
  overrides: Partial<AnalyticsConfig>,
): void => {
  config = { ...config, ...overrides };
};

/**
 * Restore the inert defaults and empty the queue: after the reset no send
 * path runs and a still-registered interval stops itself on its next tick
 * (it finds the empty endpoint and never sends).
 */
export const resetAnalytics = (): void => {
  config = DEFAULT_CONFIG;
  clearQueue();
};

/** Internal getter for the lib's own modules — never in the public barrel. */
export const getAnalyticsConfig = (): AnalyticsConfig => config;

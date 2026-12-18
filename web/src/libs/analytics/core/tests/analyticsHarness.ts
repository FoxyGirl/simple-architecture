import type {
  AnalyticsBeaconTransport,
  AnalyticsConfig,
  AnalyticsEvent,
  AnalyticsTransport,
} from '../../types';

import { configureAnalytics, resetAnalytics } from '../configure';
import { stopFlushTimer } from '../flush';

/** The ingest path the harness configuration composes. */
export const HARNESS_PATH = '/api/analytics/events';

export type HarnessSend = { path: string; events: AnalyticsEvent[] };

export type AnalyticsHarness = {
  sends: HarnessSend[];
  beacons: HarnessSend[];
  transport: AnalyticsTransport;
  beaconTransport: AnalyticsBeaconTransport;
  failSends: (mode: 'reject' | 'throw', error?: Error) => void;
  failBeacons: () => void;
  clearFailures: () => void;
  setup: (overrides?: Partial<AnalyticsConfig>) => void;
  teardown: () => void;
  dispatchPagehide: () => void;
};

/**
 * Harness: recording fakes for both transport seams — the async batch
 * transport and the sync pagehide beacon transport — plus failure modes and
 * a `pagehide` dispatcher; `setup` resets the lib seams and injects the
 * fakes through `configureAnalytics`, `teardown` restores. No browser API is
 * patched: the core never touches `fetch` or `navigator` (the app wires the
 * real transports to the api lib at boot).
 */
export const createAnalyticsHarness = (): AnalyticsHarness => {
  const sends: HarnessSend[] = [];
  const beacons: HarnessSend[] = [];

  let failureMode: 'reject' | 'throw' | null = null;
  let failureError = new Error('analytics transport failed');
  let beaconRefused = false;

  const transport: AnalyticsTransport = (path, events) => {
    sends.push({ path, events: [...events] });

    if (failureMode === 'throw') throw failureError;
    if (failureMode === 'reject') return Promise.reject(failureError);

    return Promise.resolve();
  };

  const beaconTransport: AnalyticsBeaconTransport = (path, events) => {
    beacons.push({ path, events: [...events] });

    return !beaconRefused;
  };

  return {
    sends,
    beacons,
    transport,
    beaconTransport,
    failSends: (mode, error) => {
      failureMode = mode;
      failureError = error ?? new Error('analytics transport failed');
    },
    failBeacons: () => {
      beaconRefused = true;
    },
    clearFailures: () => {
      failureMode = null;
    },
    setup: (overrides) => {
      resetAnalytics();
      stopFlushTimer();
      configureAnalytics({
        beaconTransport,
        endpoint: HARNESS_PATH,
        flushIntervalMs: 5000,
        flushThreshold: 3,
        maxQueueSize: 5,
        transport,
        ...overrides,
      });
    },
    teardown: () => {
      stopFlushTimer();
      resetAnalytics();
      sends.length = 0;
      beacons.length = 0;
      failureMode = null;
      beaconRefused = false;
    },
    dispatchPagehide: () => {
      window.dispatchEvent(new Event('pagehide'));
    },
  };
};

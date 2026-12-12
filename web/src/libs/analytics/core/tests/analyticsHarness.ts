import type {
  AnalyticsConfig,
  AnalyticsEvent,
  AnalyticsTransport,
} from '../../types';
import { configureAnalytics, resetAnalytics } from '../configure';
import { stopFlushTimer } from '../flush';

/** The ingest URL the harness configuration produces. */
export const HARNESS_URL = 'https://analytics.test/api/analytics/events';

export type HarnessSend = { url: string; events: AnalyticsEvent[] };

export type HarnessBeacon = { url: string; data: unknown };

export type AnalyticsHarness = {
  sends: HarnessSend[];
  beacons: HarnessBeacon[];
  transport: AnalyticsTransport;
  failSends: (mode: 'reject' | 'throw', error?: Error) => void;
  clearFailures: () => void;
  setup: (overrides?: Partial<AnalyticsConfig>) => void;
  teardown: () => void;
  dispatchPagehide: () => void;
  removeSendBeacon: () => void;
};

/**
 * Harness: a recording fake transport, a `sendBeacon` stub, failure modes and
 * a `pagehide` dispatcher; `setup` resets the lib seams, `teardown` restores.
 */
export const createAnalyticsHarness = (): AnalyticsHarness => {
  const sends: HarnessSend[] = [];
  const beacons: HarnessBeacon[] = [];

  let failureMode: 'reject' | 'throw' | null = null;
  let failureError = new Error('analytics transport failed');
  let beaconDescriptor: PropertyDescriptor | undefined;
  let beaconInstalled = false;

  const transport: AnalyticsTransport = (url, events) => {
    sends.push({ url, events: [...events] });

    if (failureMode === 'throw') throw failureError;
    if (failureMode === 'reject') return Promise.reject(failureError);

    return Promise.resolve();
  };

  const sendBeacon = (url: string, data?: unknown): boolean => {
    beacons.push({ url, data });
    return true;
  };

  const installSendBeacon = (): void => {
    if (beaconInstalled) return;

    beaconDescriptor = Object.getOwnPropertyDescriptor(navigator, 'sendBeacon');
    Object.defineProperty(navigator, 'sendBeacon', {
      value: sendBeacon,
      configurable: true,
      writable: true,
    });
    beaconInstalled = true;
  };

  const restoreSendBeacon = (): void => {
    if (!beaconInstalled) return;

    if (beaconDescriptor) {
      Object.defineProperty(navigator, 'sendBeacon', beaconDescriptor);
    } else {
      delete (navigator as { sendBeacon?: unknown }).sendBeacon;
    }
    beaconInstalled = false;
  };

  return {
    sends,
    beacons,
    transport,
    failSends: (mode, error) => {
      failureMode = mode;
      failureError = error ?? new Error('analytics transport failed');
    },
    clearFailures: () => {
      failureMode = null;
    },
    setup: (overrides) => {
      resetAnalytics();
      stopFlushTimer();
      installSendBeacon();
      configureAnalytics({
        baseUrl: 'https://analytics.test',
        endpoint: '/api/analytics/events',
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
      restoreSendBeacon();
      sends.length = 0;
      beacons.length = 0;
      failureMode = null;
    },
    dispatchPagehide: () => {
      window.dispatchEvent(new Event('pagehide'));
    },
    removeSendBeacon: () => {
      // An own `undefined` hides the native prototype method (happy-dom).
      (navigator as { sendBeacon?: unknown }).sendBeacon = undefined;
    },
  };
};

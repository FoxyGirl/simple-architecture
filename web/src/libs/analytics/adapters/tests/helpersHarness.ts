import { vi } from 'vitest';

import type { AnalyticsEvent } from '../../types';

import { configureAnalytics, resetAnalytics } from '../../core/configure';
import { ADA } from './fixtures';

export type HelpersHarness = {
  batches: AnalyticsEvent[][];
  setup: () => void;
  teardown: () => void;
};

/**
 * Harness: the adapter helper suites drive the real lib through its
 * configuration seam — a recording transport and a signed-in session reader,
 * so no request leaves the suite. `setup` resets the lib, installs fake
 * timers and composes the fake; `teardown` restores both.
 */
export const createHelpersHarness = (): HelpersHarness => {
  const batches: AnalyticsEvent[][] = [];

  return {
    batches,
    setup: () => {
      vi.useFakeTimers();
      resetAnalytics();
      batches.length = 0;
      configureAnalytics({
        endpoint: '/api/analytics/events',
        flushThreshold: 100,
        getSessionEmail: () => ADA,
        transport: async (_path, events) => {
          batches.push(events);
        },
      });
    },
    teardown: () => {
      vi.useRealTimers();
      resetAnalytics();
    },
  };
};

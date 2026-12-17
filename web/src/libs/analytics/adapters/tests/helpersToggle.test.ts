import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { configureAnalytics, resetAnalytics } from '../../core/configure';
import { flushAnalytics } from '../../core/flush';
import type { AnalyticsEvent } from '../../types';
import { ANALYTICS_EVENT } from '../events';
import { trackFavoriteToggle } from '../track';

const ADA = 'ada@example.com';
const SHOW = { id: 1, name: 'Show One' };

// The toggle helper chooses its catalog name from the direction; the
// configuration seam keeps the run off the transport.
describe('analytics favorite toggle helper', () => {
  let sent: AnalyticsEvent[][];

  beforeEach(() => {
    vi.useFakeTimers();
    resetAnalytics();
    sent = [];
    configureAnalytics({
      endpoint: '/api/analytics/events',
      flushThreshold: 100,
      getSessionEmail: () => ADA,
      transport: async (_path, events) => {
        sent.push(events);
      },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    resetAnalytics();
  });

  it('picks favorite_add or favorite_remove from the toggle direction', () => {
    trackFavoriteToggle(SHOW, true);
    trackFavoriteToggle(SHOW, false);
    flushAnalytics();

    expect((sent[0] ?? []).map((event) => event.name)).toEqual([
      ANALYTICS_EVENT.FAVORITE_ADD,
      ANALYTICS_EVENT.FAVORITE_REMOVE,
    ]);
  });
});

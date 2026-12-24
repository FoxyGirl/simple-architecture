import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AnalyticsEvent } from '../../types';

import { configureAnalytics, resetAnalytics } from '../../core/configure';
import { flushAnalytics } from '../../core/flush';
import { ANALYTICS_EVENT } from '../events';
import { trackPageView } from '../track';

const ADA = 'ada@example.com';
const VISITOR_KEY = 'screenscout_visitor_id';

// The attribution suites drive the real lib through its configuration seam
// with a fake transport and an injected session reader: no request ever
// leaves the suite, and the asserted batches are exactly what the ingest
// endpoint would receive.
describe('analytics attribution', () => {
  let sent: AnalyticsEvent[][];
  let sessionEmail: string | null;

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    resetAnalytics();
    sessionEmail = null;
    sent = [];
    configureAnalytics({
      endpoint: '/api/analytics/events',
      flushThreshold: 100,
      getSessionEmail: () => sessionEmail,
      transport: async (_path, events) => {
        sent.push(events);
      },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    resetAnalytics();
  });

  it('stamps the localStorage visitor id while signed out', () => {
    trackPageView('/home');
    flushAnalytics();

    const visitorId = localStorage.getItem(VISITOR_KEY);

    expect(visitorId).not.toBeNull();
    expect(sent[0]).toEqual([
      {
        name: ANALYTICS_EVENT.PAGE_VIEW,
        payload: { path: '/home' },
        anonymousId: visitorId,
      },
    ]);
  });

  it('omits anonymousId while signed in', () => {
    sessionEmail = ADA;

    trackPageView('/favorites');
    flushAnalytics();

    expect(sent[0]).toEqual([
      { name: ANALYTICS_EVENT.PAGE_VIEW, payload: { path: '/favorites' } },
    ]);
  });

  it('keeps the pre-sign-in stamp when the flush happens after sign-in', () => {
    trackPageView('/home');

    sessionEmail = ADA;
    trackPageView('/favorites');
    flushAnalytics();

    const [beforeSignIn, afterSignIn] = sent[0] ?? [];

    expect(beforeSignIn?.anonymousId).toBe(localStorage.getItem(VISITOR_KEY));
    expect(beforeSignIn?.anonymousId).not.toBeNull();
    expect(afterSignIn).toEqual({
      name: ANALYTICS_EVENT.PAGE_VIEW,
      payload: { path: '/favorites' },
    });
  });

  it('reuses the same visitor id across tracks', () => {
    trackPageView('/a');
    trackPageView('/b');
    flushAnalytics();

    const [first, second] = sent[0] ?? [];

    expect(first?.anonymousId).toBe(second?.anonymousId);
    expect(first?.anonymousId).toBe(localStorage.getItem(VISITOR_KEY));
  });
});

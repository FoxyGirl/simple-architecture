import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AnalyticsEvent } from '~/libs/analytics';
import {
  configureAnalytics,
  flushAnalytics,
  resetAnalytics,
} from '~/libs/analytics';
import { store } from '~/store';
import { clearSession, setSession } from '~/store/session';

import { ANALYTICS_EVENT } from '../events';
import { trackPageView } from '../track';

const ADA = 'ada@example.com';
const VISITOR_KEY = 'screenscout_visitor_id';

// The attribution suites drive the real lib through its configuration seam
// with a fake transport: no request ever leaves the suite, and the asserted
// batches are exactly what the ingest endpoint would receive.
describe('analytics attribution', () => {
  let sent: AnalyticsEvent[][];

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    store.dispatch(clearSession());
    sent = [];
    configureAnalytics({
      endpoint: '/api/analytics/events',
      flushThreshold: 100,
      transport: async (_url, events) => {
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
    store.dispatch(setSession({ email: ADA }));

    trackPageView('/favorites');
    flushAnalytics();

    expect(sent[0]).toEqual([
      { name: ANALYTICS_EVENT.PAGE_VIEW, payload: { path: '/favorites' } },
    ]);
  });

  it('keeps the pre-sign-in stamp when the flush happens after setSession', () => {
    trackPageView('/home');

    store.dispatch(setSession({ email: ADA }));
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

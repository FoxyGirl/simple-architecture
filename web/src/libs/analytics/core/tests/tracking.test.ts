import { afterEach, describe, expect, it, vi } from 'vitest';

import { flushAnalytics } from '../flush';
import { getQueueSize } from '../queue';
import { trackEvent } from '../trackEvent';

import { HARNESS_URL, createAnalyticsHarness } from './analyticsHarness';

describe('analytics tracking and batching', () => {
  const harness = createAnalyticsHarness();

  afterEach(() => {
    vi.useRealTimers();
    harness.teardown();
  });

  it('is inert without configuration: nothing sends, nothing throws', () => {
    expect(() => trackEvent('page_view', { path: '/home' })).not.toThrow();
    expect(() => flushAnalytics()).not.toThrow();

    expect(harness.sends).toEqual([]);
    expect(harness.beacons).toEqual([]);
  });

  it('flushes the whole queue as one batch on the threshold', () => {
    harness.setup({ flushThreshold: 3 });

    trackEvent('page_view', { path: '/' }, 'visitor-1');
    trackEvent('search_submit', { query: 'breaking bad' });

    expect(harness.sends).toEqual([]);

    trackEvent('show_details_open', { showId: 42 });

    expect(harness.sends).toHaveLength(1);
    expect(harness.sends[0]?.url).toBe(HARNESS_URL);
    expect(harness.sends[0]?.events).toEqual([
      { name: 'page_view', payload: { path: '/' }, anonymousId: 'visitor-1' },
      { name: 'search_submit', payload: { query: 'breaking bad' } },
      { name: 'show_details_open', payload: { showId: 42 } },
    ]);
    expect(getQueueSize()).toBe(0);
  });

  it('flushes on the interval when the threshold is not reached', () => {
    vi.useFakeTimers();
    harness.setup({ flushThreshold: 10, flushIntervalMs: 4000 });

    trackEvent('page_view');
    trackEvent('search_submit');

    vi.advanceTimersByTime(3999);

    expect(harness.sends).toEqual([]);

    vi.advanceTimersByTime(1);

    expect(harness.sends).toHaveLength(1);
    expect(harness.sends[0]?.events).toHaveLength(2);

    vi.advanceTimersByTime(8000);

    // The drained queue never produces an empty follow-up request.
    expect(harness.sends).toHaveLength(1);
  });

  it('flushAnalytics sends the queued events immediately', () => {
    harness.setup({ flushThreshold: 10 });

    trackEvent('page_view');

    expect(harness.sends).toEqual([]);

    flushAnalytics();

    expect(harness.sends).toHaveLength(1);
    expect(harness.sends[0]?.events).toHaveLength(1);

    flushAnalytics();

    // An empty queue is not sent as an empty batch.
    expect(harness.sends).toHaveLength(1);
  });

  it('evicts the oldest events when the queue overflows', () => {
    harness.setup({ flushThreshold: 100, maxQueueSize: 3 });

    for (const name of ['a', 'b', 'c', 'd', 'e']) trackEvent(name);

    expect(getQueueSize()).toBe(3);

    flushAnalytics();

    expect(harness.sends[0]?.events.map((event) => event.name)).toEqual([
      'c',
      'd',
      'e',
    ]);
  });

  it('carries a non-blank anonymousId and omits a blank one', () => {
    harness.setup({ flushThreshold: 10 });

    trackEvent('a', {}, ' visitor-1 ');
    trackEvent('b', {}, '   ');

    flushAnalytics();

    expect(harness.sends[0]?.events).toEqual([
      { name: 'a', payload: {}, anonymousId: 'visitor-1' },
      { name: 'b', payload: {} },
    ]);
  });
});

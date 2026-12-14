import { afterEach, describe, expect, it, vi } from 'vitest';

import { configureAnalytics, resetAnalytics } from '../configure';
import { flushAnalytics } from '../flush';
import { getQueueSize } from '../queue';
import { trackEvent } from '../trackEvent';

import { createAnalyticsHarness } from './analyticsHarness';

describe('analytics resilience', () => {
  const harness = createAnalyticsHarness();

  afterEach(() => {
    vi.useRealTimers();
    harness.teardown();
  });

  it('swallows a rejecting transport without a retry', async () => {
    harness.setup({ flushThreshold: 2 });
    harness.failSends('reject');

    trackEvent('a');
    expect(() => trackEvent('b')).not.toThrow();

    await Promise.resolve();
    await Promise.resolve();

    expect(harness.sends).toHaveLength(1);
    // The failed batch is gone — drained, never retried.
    expect(getQueueSize()).toBe(0);

    harness.clearFailures();
    trackEvent('c');
    trackEvent('d');

    expect(harness.sends).toHaveLength(2);
    expect(harness.sends[1]?.events.map((event) => event.name)).toEqual([
      'c',
      'd',
    ]);
  });

  it('swallows a synchronously throwing transport', () => {
    harness.setup({ flushThreshold: 1 });
    harness.failSends('throw');

    expect(() => trackEvent('a')).not.toThrow();
    expect(() => flushAnalytics()).not.toThrow();
    expect(getQueueSize()).toBe(0);
  });

  it('ignores garbage names and payloads and keeps working', () => {
    harness.setup({ flushThreshold: 100 });

    expect(() => trackEvent(42 as unknown as string)).not.toThrow();
    expect(() => trackEvent('')).not.toThrow();
    expect(() => trackEvent('   ')).not.toThrow();
    expect(() =>
      trackEvent('ok', 'junk' as unknown as Record<string, unknown>),
    ).not.toThrow();
    expect(() =>
      trackEvent('ok2', null as unknown as Record<string, unknown>),
    ).not.toThrow();
    expect(() => trackEvent('ok3', {}, 7 as unknown as string)).not.toThrow();

    // Garbage names never queue; the valid events survive.
    expect(getQueueSize()).toBe(3);

    flushAnalytics();

    expect(harness.sends[0]?.events).toEqual([
      { name: 'ok', payload: {} },
      { name: 'ok2', payload: {} },
      { name: 'ok3', payload: {} },
    ]);
  });

  it('stays inert and bounded while the endpoint is unconfigured', () => {
    configureAnalytics({ maxQueueSize: 3 });

    for (const name of ['a', 'b', 'c', 'd', 'e']) trackEvent(name);

    expect(harness.sends).toEqual([]);
    expect(getQueueSize()).toBe(3);
    expect(() => flushAnalytics()).not.toThrow();
    expect(getQueueSize()).toBe(3);

    // Nothing is evicted: composing the endpoint delivers the retained
    // (oldest) events — the newcomers were dropped while undeliverable.
    configureAnalytics({
      endpoint: '/api/analytics/events',
      transport: harness.transport,
    });
    flushAnalytics();

    expect(harness.sends[0]?.events.map((event) => event.name)).toEqual([
      'a',
      'b',
      'c',
    ]);
    expect(getQueueSize()).toBe(0);
  });

  it('resetAnalytics returns the lib to the inert state', () => {
    vi.useFakeTimers();
    harness.setup();

    trackEvent('page_view');
    resetAnalytics();
    trackEvent('page_view');

    vi.advanceTimersByTime(60_000);
    flushAnalytics();

    expect(harness.sends).toEqual([]);
    expect(harness.beacons).toEqual([]);
    // The post-reset event queues inertly and never leaves.
    expect(getQueueSize()).toBe(1);
  });
});

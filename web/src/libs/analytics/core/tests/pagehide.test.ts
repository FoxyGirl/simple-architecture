import { afterEach, describe, expect, it, vi } from 'vitest';

import { flushAnalytics } from '../flush';
import { getQueueSize } from '../queue';
import { trackEvent } from '../trackEvent';

import { HARNESS_PATH, createAnalyticsHarness } from './analyticsHarness';

describe('analytics pagehide flush', () => {
  const harness = createAnalyticsHarness();

  afterEach(() => harness.teardown());

  it('flushes the queue through the beacon transport on pagehide', () => {
    harness.setup({ flushThreshold: 100 });

    trackEvent('page_view', { path: '/' }, 'visitor-1');
    trackEvent('search_submit');

    harness.dispatchPagehide();

    expect(harness.beacons).toHaveLength(1);
    expect(harness.beacons[0]?.path).toBe(HARNESS_PATH);
    expect(harness.beacons[0]?.events).toEqual([
      { name: 'page_view', payload: { path: '/' }, anonymousId: 'visitor-1' },
      { name: 'search_submit', payload: {} },
    ]);
    expect(getQueueSize()).toBe(0);
    // The regular transport stays out of the pagehide path.
    expect(harness.sends).toEqual([]);
  });

  it('does nothing on pagehide while unconfigured', () => {
    trackEvent('page_view');
    harness.dispatchPagehide();

    expect(harness.beacons).toEqual([]);
    expect(harness.sends).toEqual([]);
  });

  it('falls back to the transport with the same batch on a refused beacon', () => {
    harness.setup({ flushThreshold: 100 });
    harness.failBeacons();

    trackEvent('page_view');
    harness.dispatchPagehide();

    expect(harness.beacons).toHaveLength(1);
    expect(harness.sends).toHaveLength(1);
    expect(harness.sends[0]?.path).toBe(HARNESS_PATH);
    expect(harness.sends[0]?.events).toEqual([
      { name: 'page_view', payload: {} },
    ]);
    expect(getQueueSize()).toBe(0);
  });

  it('registers nothing outside a browser and keeps tracking safe', () => {
    harness.setup({ flushThreshold: 100 });
    vi.stubGlobal('window', undefined);

    expect(() => trackEvent('page_view')).not.toThrow();

    vi.unstubAllGlobals();

    // The event still queues and leaves through the transport.
    flushAnalytics();

    expect(harness.sends).toHaveLength(1);
  });
});

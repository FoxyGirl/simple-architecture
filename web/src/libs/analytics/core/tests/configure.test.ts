import { afterEach, describe, expect, it } from 'vitest';

import {
  DEFAULT_FLUSH_INTERVAL_MS,
  DEFAULT_FLUSH_THRESHOLD,
  DEFAULT_MAX_QUEUE_SIZE,
  configureAnalytics,
  getAnalyticsConfig,
  resetAnalytics,
} from '../configure';
import { fetchAnalyticsTransport } from '../fetchTransport';
import { getQueueSize } from '../queue';
import { trackEvent } from '../trackEvent';

import { createAnalyticsHarness } from './analyticsHarness';

describe('analytics configuration', () => {
  const harness = createAnalyticsHarness();

  afterEach(() => harness.teardown());

  it('is inert by default: no endpoint, the fetch transport', () => {
    const config = getAnalyticsConfig();

    expect(config.baseUrl).toBe('');
    expect(config.endpoint).toBe('');
    expect(config.flushIntervalMs).toBe(DEFAULT_FLUSH_INTERVAL_MS);
    expect(config.flushThreshold).toBe(DEFAULT_FLUSH_THRESHOLD);
    expect(config.maxQueueSize).toBe(DEFAULT_MAX_QUEUE_SIZE);
    expect(config.transport).toBe(fetchAnalyticsTransport);
  });

  it('merges overrides and keeps the untouched values', () => {
    configureAnalytics({ endpoint: '/api/analytics/events' });
    configureAnalytics({ baseUrl: 'https://api.test' });

    const config = getAnalyticsConfig();

    expect(config.baseUrl).toBe('https://api.test');
    expect(config.endpoint).toBe('/api/analytics/events');
    expect(config.transport).toBe(fetchAnalyticsTransport);
  });

  it('resetAnalytics restores the defaults and empties the queue', () => {
    harness.setup();
    trackEvent('page_view');

    expect(getQueueSize()).toBe(1);

    resetAnalytics();

    const config = getAnalyticsConfig();

    expect(config.endpoint).toBe('');
    expect(config.baseUrl).toBe('');
    expect(config.transport).not.toBe(harness.transport);
    expect(getQueueSize()).toBe(0);
  });
});

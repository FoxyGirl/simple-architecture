import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  DEFAULT_FEATURE_FLAGS_URL,
  configureFeatureFlags,
  getFeatureFlagsConfig,
  resetFeatureFlags,
} from '../configure';

import { createEventSourceHarness } from './featureFlagsHarness';

describe('feature-flags configuration', () => {
  beforeEach(resetFeatureFlags);

  afterEach(() => {
    resetFeatureFlags();
    vi.unstubAllGlobals();
  });

  it('defaults to the same-origin stream URL and a factory', () => {
    const config = getFeatureFlagsConfig();

    expect(config.url).toBe('/api/feature-flags/events');
    expect(config.url).toBe(DEFAULT_FEATURE_FLAGS_URL);
    expect(config.createEventSource).toBeTypeOf('function');
  });

  it('overrides the URL and the factory, then reset restores both', () => {
    const harness = createEventSourceHarness();

    configureFeatureFlags({
      url: 'http://api.test/feature-flags/events',
      createEventSource: harness.createEventSource,
    });

    expect(getFeatureFlagsConfig()).toMatchObject({
      url: 'http://api.test/feature-flags/events',
      createEventSource: harness.createEventSource,
    });

    resetFeatureFlags();

    expect(getFeatureFlagsConfig().url).toBe(DEFAULT_FEATURE_FLAGS_URL);
    expect(getFeatureFlagsConfig().createEventSource).not.toBe(
      harness.createEventSource,
    );
  });

  it('keeps the current factory when only the URL changes', () => {
    const harness = createEventSourceHarness();

    configureFeatureFlags({ createEventSource: harness.createEventSource });
    configureFeatureFlags({ url: '/custom/events' });

    const config = getFeatureFlagsConfig();

    expect(config.url).toBe('/custom/events');
    expect(config.createEventSource).toBe(harness.createEventSource);
  });

  it('degrades to a no-op source without a global EventSource', () => {
    vi.stubGlobal('EventSource', undefined);

    const source = getFeatureFlagsConfig().createEventSource(
      DEFAULT_FEATURE_FLAGS_URL,
    );
    const listener = vi.fn();

    expect(() => {
      source.addEventListener('flags', listener);
      source.close();
    }).not.toThrow();
    expect(listener).not.toHaveBeenCalled();
  });
});

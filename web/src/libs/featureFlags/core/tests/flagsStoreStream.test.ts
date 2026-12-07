import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { FeatureFlags } from '../../types';
import {
  DEFAULT_FEATURE_FLAGS_URL,
  configureFeatureFlags,
  resetFeatureFlags,
} from '../configure';
import {
  getFlag,
  getFlagsSnapshot,
  resetFlagsStore,
  subscribe,
} from '../flagsStore';

import {
  createEventSourceHarness,
  type EventSourceHarness,
} from './featureFlagsHarness';

const SEEDED: FeatureFlags = {
  isNeonCardsEnabled: true,
  isShowDetailsEnabled: true,
};

describe('feature-flags stream updates', () => {
  let harness: EventSourceHarness;
  let notifications: number;

  beforeEach(() => {
    resetFlagsStore();
    resetFeatureFlags();
    harness = createEventSourceHarness();
    configureFeatureFlags({ createEventSource: harness.createEventSource });
    notifications = 0;
    subscribe(() => {
      notifications += 1;
    });
  });

  afterEach(() => {
    resetFlagsStore();
    resetFeatureFlags();
    vi.unstubAllGlobals();
  });

  it('replaces the snapshot with a fresh delivery (reconnect self-heal)', () => {
    harness.last().emit(SEEDED);
    harness.last().emit({ ...SEEDED, isNeonCardsEnabled: false });

    expect(getFlag('isNeonCardsEnabled')).toBe(false);
    expect(getFlagsSnapshot()).toEqual({
      ...SEEDED,
      isNeonCardsEnabled: false,
    });
    expect(notifications).toBe(2);
  });

  it('ignores malformed JSON and keeps the last snapshot', () => {
    harness.last().emit(SEEDED);
    harness.last().emitRaw('{not json');

    expect(getFlagsSnapshot()).toEqual(SEEDED);
    expect(notifications).toBe(1);
  });

  it('ignores payloads that are not a boolean map', () => {
    harness.last().emit(SEEDED);

    for (const payload of ['null', '[]', '"flags"', '{"a":1}', '{"a":null}']) {
      harness.last().emitRaw(payload);
    }

    expect(getFlagsSnapshot()).toEqual(SEEDED);
    expect(notifications).toBe(1);
  });

  it('treats an empty object as a valid empty flag map', () => {
    harness.last().emit({});

    expect(getFlagsSnapshot()).toEqual({});
    expect(notifications).toBe(1);
  });

  it('keeps a no-op connection when no global EventSource exists', () => {
    resetFlagsStore();
    resetFeatureFlags();
    vi.stubGlobal('EventSource', undefined);

    expect(() => {
      subscribe(() => {});
    }).not.toThrow();
    expect(DEFAULT_FEATURE_FLAGS_URL).toBe('/api/feature-flags/events');
    expect(getFlagsSnapshot()).toBeNull();
  });
});

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import type { FeatureFlags } from '../../types';
import { configureFeatureFlags, resetFeatureFlags } from '../configure';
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

describe('feature-flags store', () => {
  let harness: EventSourceHarness;

  beforeEach(() => {
    resetFlagsStore();
    resetFeatureFlags();
    harness = createEventSourceHarness();
    configureFeatureFlags({ createEventSource: harness.createEventSource });
  });

  afterEach(() => {
    resetFlagsStore();
    resetFeatureFlags();
  });

  it('starts with no snapshot, no values and no connection', () => {
    expect(getFlagsSnapshot()).toBeNull();
    expect(getFlag('isNeonCardsEnabled')).toBeUndefined();
    expect(harness.sources).toHaveLength(0);
  });

  it('opens one shared connection for the first listener only', () => {
    const first = subscribe(() => {});
    const second = subscribe(() => {});

    expect(harness.sources).toHaveLength(1);
    expect(harness.last().url).toBe('/api/feature-flags/events');

    first();
    expect(harness.last().isClosed()).toBe(false);

    second();
    expect(harness.last().isClosed()).toBe(true);
  });

  it('stores the streamed snapshot and notifies every listener', () => {
    const calls: string[] = [];

    subscribe(() => calls.push('first'));
    subscribe(() => calls.push('second'));
    harness.last().emit(SEEDED);

    expect(getFlagsSnapshot()).toEqual(SEEDED);
    expect(getFlag('isNeonCardsEnabled')).toBe(true);
    expect(getFlag('isShowDetailsEnabled')).toBe(true);
    expect(getFlag('noSuchFlag')).toBeUndefined();
    expect(getFlag('toString')).toBeUndefined();
    expect(calls).toEqual(['first', 'second']);
  });

  it('stops notifying an unsubscribed listener', () => {
    const calls: string[] = [];
    const unsubscribe = subscribe(() => calls.push('removed'));

    unsubscribe();
    subscribe(() => calls.push('kept'));
    harness.last().emit(SEEDED);

    expect(calls).toEqual(['kept']);
  });

  it('opens a fresh connection after the last listener leaves', () => {
    const unsubscribe = subscribe(() => {});

    unsubscribe();
    expect(harness.last().isClosed()).toBe(true);

    subscribe(() => {});
    expect(harness.sources).toHaveLength(2);
    expect(harness.last().isClosed()).toBe(false);
  });
});

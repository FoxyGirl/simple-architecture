import { afterEach, describe, expect, it } from 'vitest';

import type { FeatureFlags } from '../../types';

import { applyFeatureFlags } from '../applyFeatureFlags';
import {
  getFlag,
  getFlagsSnapshot,
  resetFlagsStore,
  subscribe,
} from '../flagsStore';

const SEEDED: FeatureFlags = {
  isNeonCardsEnabled: true,
  isShowDetailsEnabled: true,
};

describe('feature-flags store', () => {
  afterEach(resetFlagsStore);

  it('starts with no snapshot and no values', () => {
    expect(getFlagsSnapshot()).toBeNull();
    expect(getFlag('isNeonCardsEnabled')).toBeUndefined();
  });

  it('stores the applied snapshot and resolves owned flags', () => {
    applyFeatureFlags(JSON.stringify(SEEDED));

    expect(getFlagsSnapshot()).toEqual(SEEDED);
    expect(getFlag('isNeonCardsEnabled')).toBe(true);
    expect(getFlag('isShowDetailsEnabled')).toBe(true);
    expect(getFlag('noSuchFlag')).toBeUndefined();
    expect(getFlag('toString')).toBeUndefined();
  });

  it('notifies every listener when a snapshot is applied', () => {
    const calls: string[] = [];

    subscribe(() => calls.push('first'));
    subscribe(() => calls.push('second'));
    applyFeatureFlags(JSON.stringify(SEEDED));

    expect(calls).toEqual(['first', 'second']);
  });

  it('stops notifying an unsubscribed listener', () => {
    const calls: string[] = [];
    const unsubscribe = subscribe(() => calls.push('removed'));

    unsubscribe();
    subscribe(() => calls.push('kept'));
    applyFeatureFlags(JSON.stringify(SEEDED));

    expect(calls).toEqual(['kept']);
  });

  it('drops the snapshot and the listeners on reset', () => {
    const calls: string[] = [];

    subscribe(() => calls.push('removed'));
    applyFeatureFlags(JSON.stringify(SEEDED));
    resetFlagsStore();

    expect(getFlagsSnapshot()).toBeNull();
    expect(getFlag('isNeonCardsEnabled')).toBeUndefined();

    applyFeatureFlags(JSON.stringify({ isNeonCardsEnabled: false }));

    expect(getFlagsSnapshot()).toEqual({ isNeonCardsEnabled: false });
    expect(calls).toEqual(['removed']);
  });
});

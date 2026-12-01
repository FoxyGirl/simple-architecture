import { beforeEach, describe, expect, it } from 'vitest';

import {
  addFlag,
  featureFlags,
  getAllFlags,
  getFlag,
  hasFlag,
  resetFeatureFlags,
} from '../storage';

const SEEDED = {
  isNeonCardsEnabled: true,
  isShowDetailsEnabled: true,
};

describe('feature-flags storage', () => {
  beforeEach(resetFeatureFlags);

  it('holds exactly the two seeded flags, both true, on a fresh store', () => {
    expect(featureFlags).toEqual(SEEDED);
  });

  it('serves every value as a boolean', () => {
    const served = getAllFlags();

    expect(Object.keys(served)).not.toHaveLength(0);
    for (const value of Object.values(served)) {
      expect(typeof value).toBe('boolean');
    }
  });

  it('serves own-property flags only, inherited names stay unknown', () => {
    expect(getFlag('isNeonCardsEnabled')).toBe(true);
    expect(getFlag('isShowDetailsEnabled')).toBe(true);

    expect(getFlag('noSuchFlag')).toBeUndefined();
    expect(getFlag('toString')).toBeUndefined();
  });

  it('adds new entries and reports own-property existence', () => {
    expect(hasFlag('isNeonCardsEnabled')).toBe(true);
    expect(hasFlag('toString')).toBe(false);
    expect(hasFlag('isXEnabled')).toBe(false);

    addFlag('isXEnabled', false);

    expect(hasFlag('isXEnabled')).toBe(true);
    expect(featureFlags.isXEnabled).toBe(false);
    expect(getFlag('isXEnabled')).toBe(false);
  });

  it('restores the seeded state after arbitrary mutations', () => {
    featureFlags.isNeonCardsEnabled = false;
    featureFlags.isRuntimeAdded = true;
    delete featureFlags.isShowDetailsEnabled;

    resetFeatureFlags();

    expect(featureFlags).toEqual(SEEDED);
  });
});

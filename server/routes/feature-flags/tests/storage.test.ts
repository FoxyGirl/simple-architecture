import { beforeEach, describe, expect, it } from 'vitest';

import { featureFlags, getAllFlags, resetFeatureFlags } from '../storage';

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

  it('restores the seeded state after arbitrary mutations', () => {
    featureFlags.isNeonCardsEnabled = false;
    featureFlags.isRuntimeAdded = true;
    delete featureFlags.isShowDetailsEnabled;

    resetFeatureFlags();

    expect(featureFlags).toEqual(SEEDED);
  });
});

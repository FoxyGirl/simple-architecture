import { beforeEach, describe, expect, it } from 'vitest';

import {
  addFlag,
  featureFlags,
  getAllFlags,
  getFlag,
  hasFlag,
  removeFlag,
  resetFeatureFlags,
  setFlag,
} from '../storage';

const SEEDED = {
  isNeonCardsEnabled: true,
  isShowDetailsEnabled: true,
  isBuyTicketEnabled: true,
};

describe('feature-flags storage', () => {
  beforeEach(resetFeatureFlags);

  it('holds exactly the seeded flags, all true, on a fresh store', () => {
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

  it('sets and removes existing entries only, seeded or runtime', () => {
    addFlag('isXEnabled', true);

    expect(setFlag('isXEnabled', false)).toBe(true);
    expect(getFlag('isXEnabled')).toBe(false);

    expect(setFlag('noSuchFlag', true)).toBe(false);
    expect(setFlag('toString', true)).toBe(false);
    expect(hasFlag('toString')).toBe(false);

    expect(removeFlag('isNeonCardsEnabled')).toBe(true);
    expect(hasFlag('isNeonCardsEnabled')).toBe(false);
    expect(removeFlag('noSuchFlag')).toBe(false);
    expect(removeFlag('toString')).toBe(false);
  });

  it('restores the seeded state after arbitrary mutations', () => {
    featureFlags.isNeonCardsEnabled = false;
    featureFlags.isRuntimeAdded = true;
    delete featureFlags.isShowDetailsEnabled;

    resetFeatureFlags();

    expect(featureFlags).toEqual(SEEDED);
  });
});

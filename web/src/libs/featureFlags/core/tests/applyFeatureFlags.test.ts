import { afterEach, beforeEach, describe, expect, it } from 'vitest';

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

describe('applyFeatureFlags', () => {
  let notifications: number;

  beforeEach(() => {
    resetFlagsStore();
    notifications = 0;
    subscribe(() => {
      notifications += 1;
    });
  });

  afterEach(resetFlagsStore);

  it('replaces the snapshot and notifies listeners for a boolean map', () => {
    applyFeatureFlags(JSON.stringify(SEEDED));

    expect(getFlagsSnapshot()).toEqual(SEEDED);
    expect(getFlag('isNeonCardsEnabled')).toBe(true);
    expect(getFlag('isShowDetailsEnabled')).toBe(true);
    expect(notifications).toBe(1);
  });

  it('accepts the empty object as a valid empty flag map', () => {
    applyFeatureFlags('{}');

    expect(getFlagsSnapshot()).toEqual({});
    expect(notifications).toBe(1);
  });

  it('ignores malformed JSON and keeps the last snapshot', () => {
    applyFeatureFlags(JSON.stringify(SEEDED));
    applyFeatureFlags('{not json');

    expect(getFlagsSnapshot()).toEqual(SEEDED);
    expect(notifications).toBe(1);
  });

  it('ignores payloads that are not a boolean map', () => {
    applyFeatureFlags(JSON.stringify(SEEDED));

    for (const payload of [
      'null',
      '[]',
      '"flags"',
      '{"a":1}',
      '{"a":null}',
      '{"a":true,"b":"no"}',
    ]) {
      applyFeatureFlags(payload);
    }

    expect(getFlagsSnapshot()).toEqual(SEEDED);
    expect(notifications).toBe(1);
  });

  it('notifies on every applied snapshot', () => {
    applyFeatureFlags('{"a":true}');
    applyFeatureFlags('{"a":false}');

    expect(getFlagsSnapshot()).toEqual({ a: false });
    expect(notifications).toBe(2);
  });
});

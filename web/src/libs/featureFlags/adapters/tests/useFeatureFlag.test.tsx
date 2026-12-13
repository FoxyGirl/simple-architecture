import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { useFeatureFlag } from '../useFeatureFlag';

import {
  resetFeatureFlagsHarness,
  setUpFeatureFlags,
} from './useFeatureFlagHarness';

afterEach(() => {
  cleanup();
  resetFeatureFlagsHarness();
});

describe('useFeatureFlag', () => {
  it('returns false before the first snapshot', () => {
    setUpFeatureFlags();

    const { result } = renderHook(() => useFeatureFlag('isNeonCardsEnabled'));

    expect(result.current).toBe(false);
  });

  it('returns the value from the applied snapshot', () => {
    const flags = setUpFeatureFlags();
    const { result } = renderHook(() => useFeatureFlag('isNeonCardsEnabled'));

    flags.emit({ isNeonCardsEnabled: true });

    expect(result.current).toBe(true);
  });

  it('updates live on every applied snapshot', () => {
    const flags = setUpFeatureFlags();
    const { result } = renderHook(() => useFeatureFlag('isNeonCardsEnabled'));

    flags.emit({ isNeonCardsEnabled: true });
    expect(result.current).toBe(true);

    flags.emit({ isNeonCardsEnabled: false });
    expect(result.current).toBe(false);
  });

  it('returns false for a name the snapshot does not serve', () => {
    const flags = setUpFeatureFlags();
    const { result } = renderHook(() => useFeatureFlag('isNeonCardsEnabled'));

    flags.emit({ isShowDetailsEnabled: true });

    expect(result.current).toBe(false);
  });

  it('shares the snapshot between hooks with different names', () => {
    const flags = setUpFeatureFlags();
    const { result } = renderHook(() => ({
      neon: useFeatureFlag('isNeonCardsEnabled'),
      details: useFeatureFlag('isShowDetailsEnabled'),
    }));

    flags.emit({ isNeonCardsEnabled: true, isShowDetailsEnabled: false });

    expect(result.current).toEqual({ neon: true, details: false });
  });
});

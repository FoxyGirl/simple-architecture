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

  it('returns the value from the streamed snapshot', () => {
    const flags = setUpFeatureFlags();
    const { result } = renderHook(() => useFeatureFlag('isNeonCardsEnabled'));

    flags.emit({ isNeonCardsEnabled: true });

    expect(result.current).toBe(true);
  });

  it('updates live on a new event without remounting the connection', () => {
    const flags = setUpFeatureFlags();
    const { result } = renderHook(() => useFeatureFlag('isNeonCardsEnabled'));

    flags.emit({ isNeonCardsEnabled: true });
    expect(result.current).toBe(true);

    flags.emit({ isNeonCardsEnabled: false });
    expect(result.current).toBe(false);
    expect(flags.sources).toHaveLength(1);
    expect(flags.last().isClosed()).toBe(false);
  });

  it('returns false for a name the snapshot does not serve', () => {
    const flags = setUpFeatureFlags();
    const { result } = renderHook(() => useFeatureFlag('isNeonCardsEnabled'));

    flags.emit({ isShowDetailsEnabled: true });

    expect(result.current).toBe(false);
  });

  it('shares one connection between hooks with different names', () => {
    const flags = setUpFeatureFlags();
    const { result } = renderHook(() => ({
      neon: useFeatureFlag('isNeonCardsEnabled'),
      details: useFeatureFlag('isShowDetailsEnabled'),
    }));

    expect(flags.sources).toHaveLength(1);

    flags.emit({ isNeonCardsEnabled: true, isShowDetailsEnabled: false });

    expect(result.current).toEqual({ neon: true, details: false });
  });

  it('closes the shared connection when the last consumer unmounts', () => {
    const flags = setUpFeatureFlags();
    const first = renderHook(() => useFeatureFlag('isNeonCardsEnabled'));
    const second = renderHook(() => useFeatureFlag('isShowDetailsEnabled'));

    expect(flags.sources).toHaveLength(1);

    first.unmount();
    expect(flags.last().isClosed()).toBe(false);

    second.unmount();
    expect(flags.last().isClosed()).toBe(true);
  });
});

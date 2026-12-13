import { act } from '@testing-library/react';

import { applyFeatureFlags } from '../../core/applyFeatureFlags';
import { resetFlagsStore } from '../../core/flagsStore';

import type { FeatureFlags } from '../../types';

export type FeatureFlagHarness = {
  emit: (flags: FeatureFlags) => void;
};

/**
 * Resets the flag store for one test and returns a harness that applies a
 * snapshot inside `act`, so hook updates flush like a real server message.
 * Emitting twice models the server's fresh snapshot on reconnect: the new map
 * replaces the previous one.
 */
export const setUpFeatureFlags = (): FeatureFlagHarness => {
  resetFlagsStore();

  return {
    emit: (flags) => {
      act(() => applyFeatureFlags(JSON.stringify(flags)));
    },
  };
};

/** Drops the module state a rendered hook may have left behind. */
export const resetFeatureFlagsHarness = (): void => {
  resetFlagsStore();
};

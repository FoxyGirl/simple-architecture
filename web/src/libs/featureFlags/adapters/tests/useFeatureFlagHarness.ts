import { act } from '@testing-library/react';

import {
  createEventSourceHarness,
  type EventSourceHarness,
} from '../../core/tests/featureFlagsHarness';
import { configureFeatureFlags, resetFeatureFlags } from '../../core/configure';
import { resetFlagsStore } from '../../core/flagsStore';

import type { FeatureFlags } from '../../types';

export type FeatureFlagHarness = EventSourceHarness & {
  emit: (flags: FeatureFlags) => void;
};

/**
 * Points the core at a fake EventSource factory for one test and returns a
 * harness that pushes stream snapshots inside `act`, so hook updates flush
 * like real events. Emitting twice models the reconnect self-heal: the fresh
 * snapshot replaces the previous one on the same listener.
 */
export const setUpFeatureFlags = (): FeatureFlagHarness => {
  resetFlagsStore();
  resetFeatureFlags();

  const harness = createEventSourceHarness();

  configureFeatureFlags({ createEventSource: harness.createEventSource });

  return {
    ...harness,
    emit: (flags) => {
      act(() => harness.last().emit(flags));
    },
  };
};

/** Drops the module state a rendered hook may have left behind. */
export const resetFeatureFlagsHarness = (): void => {
  resetFlagsStore();
  resetFeatureFlags();
};

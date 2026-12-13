import type { RootState } from '../types';
import type { FeatureFlagsState } from './types';

/** The last flag object the backend served, or `null` before the first load. */
export const selectFeatureFlags = (
  state: RootState,
): FeatureFlagsState['flags'] => state.featureFlags.flags;

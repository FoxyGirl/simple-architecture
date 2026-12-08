import type { FeatureFlags } from '../types';

import { setFlagsSnapshot } from './flagsStore';

const isFeatureFlags = (value: unknown): value is FeatureFlags =>
  typeof value === 'object' &&
  value !== null &&
  !Array.isArray(value) &&
  Object.values(value).every((flag) => typeof flag === 'boolean');

/**
 * Applies a raw server payload to the flag store: a valid JSON boolean map
 * replaces the snapshot and notifies listeners (the empty object is valid). A
 * malformed payload or a non-boolean map is ignored, so the last good
 * snapshot survives.
 */
export const applyFeatureFlags = (rawData: string): void => {
  try {
    const parsed: unknown = JSON.parse(rawData);

    if (isFeatureFlags(parsed)) setFlagsSnapshot(parsed);
  } catch {
    // Keep the last good snapshot.
  }
};

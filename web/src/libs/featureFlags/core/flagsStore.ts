import type { FeatureFlags, FeatureFlagsListener } from '../types';

let snapshot: FeatureFlags | null = null;

const listeners = new Set<FeatureFlagsListener>();

/** The last applied flag map, or `null` before the first snapshot. */
export const getFlagsSnapshot = (): FeatureFlags | null => snapshot;

/**
 * One flag's applied value; `undefined` before the first snapshot and for a
 * name the snapshot does not own.
 */
export const getFlag = (name: string): boolean | undefined => {
  if (snapshot === null || !Object.hasOwn(snapshot, name)) return undefined;

  return snapshot[name];
};

/**
 * Replaces the snapshot and notifies every listener. Internal: the state is
 * fed only through `applyFeatureFlags`, which validates the payload first.
 */
export const setFlagsSnapshot = (flags: FeatureFlags): void => {
  snapshot = flags;
  listeners.forEach((listener) => listener());
};

/** Plain listener registry — the external-store subscription. */
export const subscribe = (listener: FeatureFlagsListener): (() => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

/** Test seam: drop the snapshot and the listeners. */
export const resetFlagsStore = (): void => {
  listeners.clear();
  snapshot = null;
};

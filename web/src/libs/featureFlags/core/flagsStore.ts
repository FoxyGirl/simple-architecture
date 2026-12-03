import type { FeatureFlags, FeatureFlagsListener } from '../types';

import { openFlagsConnection } from './connection';

let snapshot: FeatureFlags | null = null;

const listeners = new Set<FeatureFlagsListener>();

let closeConnection: (() => void) | null = null;

/** The last streamed flag map, or `null` before the first snapshot. */
export const getFlagsSnapshot = (): FeatureFlags | null => snapshot;

/**
 * One flag's streamed value; `undefined` before the first snapshot and for a
 * name the snapshot does not own.
 */
export const getFlag = (name: string): boolean | undefined => {
  if (snapshot === null || !Object.hasOwn(snapshot, name)) return undefined;

  return snapshot[name];
};

const setFlagsSnapshot = (flags: FeatureFlags): void => {
  snapshot = flags;
  listeners.forEach((listener) => listener());
};

/**
 * The ref-counted subscription: the first listener opens the single shared
 * connection, the last unsubscribe closes it. Returns the unsubscribe.
 */
export const subscribe = (listener: FeatureFlagsListener): (() => void) => {
  listeners.add(listener);

  if (listeners.size === 1) {
    closeConnection = openFlagsConnection(setFlagsSnapshot);
  }

  return () => {
    listeners.delete(listener);

    if (listeners.size === 0 && closeConnection !== null) {
      closeConnection();
      closeConnection = null;
    }
  };
};

/** Test seam: drop the snapshot, the listeners and the open connection. */
export const resetFlagsStore = (): void => {
  closeConnection?.();
  closeConnection = null;
  listeners.clear();
  snapshot = null;
};

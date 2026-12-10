import { useSyncExternalStore } from 'react';

import { getFlag, subscribe } from '../core/flagsStore';

const getServerSnapshot = () => false;

/**
 * Live feature-flag reader: the applied boolean for `featureName`, `false`
 * before the first snapshot and for a name the backend does not serve. Every
 * applied snapshot re-renders the consumer.
 */
export const useFeatureFlag = (featureName: string): boolean => {
  return useSyncExternalStore(
    subscribe,
    () => getFlag(featureName) ?? false,
    getServerSnapshot,
  );
};

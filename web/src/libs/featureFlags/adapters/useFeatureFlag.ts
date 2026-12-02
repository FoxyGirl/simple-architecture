import { useCallback, useSyncExternalStore } from 'react';

import { getFlag, subscribe } from '../core/flagsStore';

const getServerSnapshot = () => false;

/**
 * Live feature-flag reader: the streamed boolean for `featureName`, `false`
 * before the first snapshot and for a name the backend does not serve. Every
 * `flags` event re-renders the consumer; the first mount opens the single
 * shared stream connection and the last unmount closes it.
 */
export const useFeatureFlag = (featureName: string): boolean => {
  const subscribeToFlags = useCallback(
    (onChange: () => void) => subscribe(onChange),
    [],
  );

  return useSyncExternalStore(
    subscribeToFlags,
    () => getFlag(featureName) ?? false,
    getServerSnapshot,
  );
};

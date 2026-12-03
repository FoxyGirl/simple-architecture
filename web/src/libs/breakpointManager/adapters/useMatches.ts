import { useCallback, useSyncExternalStore } from 'react';

import { getQueryMatches, subscribeToQuery } from '../core/matchMediaStore';

const getServerSnapshot = () => false;

export const useMatches = (query: string) => {
  const subscribe = useCallback(
    (onChange: () => void) => subscribeToQuery(query, onChange),
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => getQueryMatches(query),
    getServerSnapshot,
  );
};

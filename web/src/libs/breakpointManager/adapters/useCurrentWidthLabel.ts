import { useSyncExternalStore } from 'react';

import type { WidthLabel } from '../types';

import { getLabelQueries } from '../core/breakpoints';
import { subscribeToQuery } from '../core/matchMediaStore';
import { getCurrentWidthLabel } from './getCurrentWidthLabel';

// Mobile-first default; hydration re-reads the client width.
const getServerSnapshot = (): WidthLabel => 'xs';

const subscribe = (onChange: () => void) => {
  const unsubscribers = Object.values(getLabelQueries()).map((query) =>
    subscribeToQuery(query, onChange),
  );

  return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
};

export const useCurrentWidthLabel = () => {
  const widthLabel = useSyncExternalStore(
    subscribe,
    getCurrentWidthLabel,
    getServerSnapshot,
  );

  return widthLabel;
};

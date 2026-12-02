import { useSyncExternalStore } from 'react';

import { subscribe } from '../core/subscribe';
import { getCurrentWidth } from '../core/getCurrentWidth';

export const useCurrentWidth = () => {
  const width = useSyncExternalStore(subscribe, getCurrentWidth);

  return width;
};

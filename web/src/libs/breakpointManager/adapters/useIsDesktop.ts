import { getDesktopQuery } from '../core/breakpoints';

import { useMatches } from './useMatches';

export const useIsDesktop = () => {
  return useMatches(getDesktopQuery());
};

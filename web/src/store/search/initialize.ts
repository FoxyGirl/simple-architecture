import { parseSearchState } from '~/utils';

import type { SearchState } from './types';

/**
 * The boot-time Entity initialization: the applied selection the URL
 * describes, read once when the store is created. A missing or invalid
 * parameter falls back to its default, exactly as the URL codec defines.
 */
export const initializeSearchState = (): SearchState =>
  parseSearchState(window.location.search);

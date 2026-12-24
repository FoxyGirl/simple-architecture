import type { SearchState } from './types';

import { ALL_GENRES } from '~/constants';

/** The idle selection a fresh store starts with. */
export const IDLE_SEARCH_STATE: SearchState = {
  search: '',
  genre: ALL_GENRES,
  page: 1,
};

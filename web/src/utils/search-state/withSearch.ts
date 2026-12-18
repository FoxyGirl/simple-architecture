import type { SearchState } from './types';

import { ALL_GENRES } from '~/constants';

/**
 * A new search invalidates the previous genre and page: the next state keeps
 * only the trimmed query.
 */
export const withSearch = (search: string): SearchState => ({
  search: search.trim(),
  genre: ALL_GENRES,
  page: 1,
});

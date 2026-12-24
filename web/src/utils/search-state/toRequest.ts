import type { SearchRequest } from './types';

import { ALL_GENRES } from '~/constants';

/**
 * The genre/page selection mapped onto the request parameters the API
 * speaks: an undefined genre means "All genres".
 */
export const toRequest = (selection: {
  search: string;
  genre: string;
  page: number;
}): SearchRequest => ({
  query: selection.search,
  genre: selection.genre === ALL_GENRES ? undefined : selection.genre,
  page: selection.page,
});

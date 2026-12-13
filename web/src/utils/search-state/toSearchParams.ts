import { ALL_GENRES } from '~/constants';

import { GENRE_PARAM, PAGE_PARAM, SEARCH_PARAM } from './constants';
import type { SearchState } from './types';

/**
 * The applied selection serialized as the query string of its URL mirror
 * (`?q=…&genre=…&page=…`). Default values are omitted, so the idle selection
 * serializes to an empty string and the mirrored URL stays clean.
 */
export const toSearchParams = (selection: SearchState): string => {
  const params = new URLSearchParams();

  if (selection.search) params.set(SEARCH_PARAM, selection.search);
  if (selection.genre !== ALL_GENRES) params.set(GENRE_PARAM, selection.genre);
  if (selection.page > 1) params.set(PAGE_PARAM, String(selection.page));

  const query = params.toString();

  return query ? `?${query}` : '';
};

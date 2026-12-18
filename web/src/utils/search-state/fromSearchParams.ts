import type { SearchState } from './types';

import { ALL_GENRES } from '~/constants';
import { GENRE_PARAM, PAGE_PARAM, SEARCH_PARAM } from './constants';

import { IDLE_SEARCH_STATE } from './idleSearchState';

/**
 * The selection a mirrored query string describes. Missing, empty or invalid
 * values fall back to the idle defaults, so a hand-edited URL can never
 * produce a broken selection; without a query the mirror describes nothing
 * and the whole selection is the idle one.
 */
export const fromSearchParams = (search: string): SearchState => {
  const params = new URLSearchParams(search);
  const query = (params.get(SEARCH_PARAM) ?? '').trim();

  if (!query) return { ...IDLE_SEARCH_STATE };

  const page = Number(params.get(PAGE_PARAM));

  return {
    search: query,
    genre: params.get(GENRE_PARAM) || ALL_GENRES,
    page: Number.isInteger(page) && page > 1 ? page : 1,
  };
};

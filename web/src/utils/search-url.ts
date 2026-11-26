import { ALL_GENRES } from '~/constants';

import { parsePageParam } from './url-params';

/**
 * The applied HomePage selection: the search query plus the genre/page
 * choice. The Redux `search` Entity owns it; the URL is its secondary mirror.
 */
export type SearchState = {
  search: string;
  genre: string;
  page: number;
};

/**
 * One `/api/search` request: the query plus the genre/page selection already
 * mapped onto the request parameters (an undefined genre means "All genres").
 */
export type SearchRequest = {
  query: string;
  genre: string | undefined;
  page: number;
};

const PARAM_KEYS = ['search', 'genre', 'page'] as const;

/** Does the URL query carry any synchronized HomePage parameter? */
export const hasSearchParams = (search: string): boolean => {
  const params = new URLSearchParams(search);

  return PARAM_KEYS.some((key) => params.has(key));
};

/**
 * The HomePage state a URL query describes. A missing or empty `search` is
 * idle, a missing or empty `genre` is "All genres", and an invalid `page` is
 * page 1. The query may carry the leading `?` of `window.location.search`.
 */
export const parseSearchState = (search: string): SearchState => {
  const params = new URLSearchParams(search);

  return {
    search: params.get('search')?.trim() ?? '',
    genre: params.get('genre') || ALL_GENRES,
    page: parsePageParam(params.get('page')),
  };
};

/**
 * The URL representation of a HomePage state: parameters equal to their
 * default are omitted, so an idle page is a bare `/` and the first page
 * carries no `page` parameter.
 */
export const serializeSearchState = (state: SearchState): URLSearchParams => {
  const params = new URLSearchParams();
  const search = state.search.trim();

  if (search) params.set('search', search);
  if (state.genre !== ALL_GENRES) params.set('genre', state.genre);
  if (state.page > 1) params.set('page', String(state.page));

  return params;
};

/**
 * The genre/page selection mapped onto the request parameters the API
 * speaks: an undefined genre means "All genres".
 */
export const toRequest = (
  query: string,
  selection: { genre: string; page: number },
): SearchRequest => ({
  query,
  genre: selection.genre === ALL_GENRES ? undefined : selection.genre,
  page: selection.page,
});

/** Is the stored request the one this selection describes? */
export const isSameRequest = (
  current: SearchRequest | null,
  next: SearchRequest,
): boolean =>
  current !== null &&
  current.query === next.query &&
  current.genre === next.genre &&
  current.page === next.page;

/**
 * A new search invalidates the previous genre and page: the next state keeps
 * only the trimmed query.
 */
export const withSearch = (
  _state: SearchState,
  search: string,
): SearchState => ({
  search: search.trim(),
  genre: ALL_GENRES,
  page: 1,
});

/** A genre change invalidates the current page. */
export const withGenre = (state: SearchState, genre: string): SearchState => ({
  ...state,
  genre,
  page: 1,
});

/** A page change keeps the applied query and genre. */
export const withPage = (state: SearchState, page: number): SearchState => ({
  ...state,
  page,
});

/** Are both states the same selection? */
export const isSameSearchState = (a: SearchState, b: SearchState): boolean =>
  a.search === b.search && a.genre === b.genre && a.page === b.page;

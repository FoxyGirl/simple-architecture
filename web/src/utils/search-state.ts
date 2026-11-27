import { ALL_GENRES } from '~/constants';

/**
 * The applied HomePage selection: the search query plus the genre/page
 * choice. The Redux `search` Entity owns it as the single source of truth.
 */
export type SearchState = {
  search: string;
  genre: string;
  page: number;
};

/** The idle selection a fresh store starts with. */
export const IDLE_SEARCH_STATE: SearchState = {
  search: '',
  genre: ALL_GENRES,
  page: 1,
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

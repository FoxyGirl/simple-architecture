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
export const toRequest = (selection: {
  search: string;
  genre: string;
  page: number;
}): SearchRequest => ({
  query: selection.search,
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
export const withSearch = (search: string): SearchState => ({
  search: search.trim(),
  genre: ALL_GENRES,
  page: 1,
});

/** The URL query parameter names of the selection mirror. */
const SEARCH_PARAM = 'q';
const GENRE_PARAM = 'genre';
const PAGE_PARAM = 'page';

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

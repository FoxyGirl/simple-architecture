/**
 * The applied HomePage selection: the search query plus the genre/page
 * choice. The Redux `search` Entity owns it as the single source of truth.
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

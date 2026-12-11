import type { SearchPage } from '~/types/show';
import type { SearchState } from '~/utils/search-state/types';

import type { RootState } from '../types';

/** The shows list of the current search result. */
export const selectShows = (state: RootState): SearchPage['shows'] =>
  state.shows.result.shows;

/** The 1-based page number of the served result. */
export const selectPage = (state: RootState): number => state.shows.result.page;

/** How many pages the current query has. */
export const selectPageCount = (state: RootState): number =>
  state.shows.result.pageCount;

/** How many shows the current query matched in total. */
export const selectTotalCount = (state: RootState): number =>
  state.shows.result.totalCount;

/** The genres present in the unfiltered result set of the applied query. */
export const selectGenres = (state: RootState): string[] => state.shows.genres;

/** The message of the last failed shows request; null while none failed. */
export const selectShowsError = (state: RootState): string | null =>
  state.shows.error;

/** The message of the last failed genres request; null while none failed. */
export const selectGenresError = (state: RootState): string | null =>
  state.shows.genresError;

/** The applied selection the HomePage presents and loads. */
export const selectSearchState = (state: RootState): SearchState =>
  state.shows.selection;

/** The applied search query; an empty value is the idle state. */
export const selectSearchQuery = (state: RootState): string =>
  state.shows.selection.search;

/** The selected genre, with "All genres" as the default. */
export const selectSearchGenre = (state: RootState): string =>
  state.shows.selection.genre;

/** The selected results page — the requested page, not the served one. */
export const selectSelectedPage = (state: RootState): number =>
  state.shows.selection.page;

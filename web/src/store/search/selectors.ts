import type { RootState } from '../types';
import type { SearchState } from './types';

/** The applied selection the HomePage presents and loads. */
export const selectSearchState = (state: RootState): SearchState =>
  state.search;

/** The applied search query; an empty value is the idle state. */
export const selectSearchQuery = (state: RootState): string =>
  state.search.search;

/** The selected genre, with "All genres" as the default. */
export const selectSearchGenre = (state: RootState): string =>
  state.search.genre;

/** The selected results page — the requested page, not the served one. */
export const selectSelectedPage = (state: RootState): number =>
  state.search.page;

import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { SearchPage } from '~/types';
import { IDLE_SEARCH_STATE, type SearchState } from '~/utils';

import type { ShowsState } from './types';

const EMPTY_RESULT: SearchPage = {
  shows: [],
  page: 1,
  pageCount: 1,
  totalCount: 0,
};

const EMPTY_STATE: ShowsState = {
  selection: { ...IDLE_SEARCH_STATE },
  result: EMPTY_RESULT,
  genres: [],
  error: null,
  genresError: null,
};

const showsSlice = createSlice({
  name: 'shows',
  // The store is the single source of truth for the selection: a fresh app
  // starts idle, and only the Tasks the Presenter runs ever change it.
  initialState: EMPTY_STATE,
  reducers: {
    // The Entity only stores what a Task fetched: the result region is
    // replaced wholesale, so superseded data can never linger, while the
    // selection the run belongs to stays untouched. A fresh result is also
    // proof the last failure is over, so the error region is cleared.
    setShowsResult(state, action: PayloadAction<SearchPage>) {
      state.result = action.payload;
      state.error = null;
    },
    // The genre list belongs to the query alone: only a query-level run
    // replaces it, so a genre or page selection keeps the chips stable. A
    // fresh list is proof the last genres failure is over.
    setShowsGenres(state, action: PayloadAction<string[]>) {
      state.genres = action.payload;
      state.genresError = null;
    },
    // The Task reports a failed run as data any presenter can read through
    // the selector; deciding whether it becomes a panel, a toast or nothing
    // stays with the Presenter.
    setShowsError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
    // The genres failure lives in its own region: the shows and genres runs
    // of one query settle independently, and a success of one must never
    // clear the failure of the other.
    setShowsGenresError(state, action: PayloadAction<string | null>) {
      state.genresError = action.payload;
    },
    // A Task dispatches the whole next selection computed by a shared
    // transition (withSearch / withGenre / withPage), so a stale field can
    // never linger from a previous view.
    setShowsSelection(state, action: PayloadAction<SearchState>) {
      state.selection = action.payload;
    },
  },
});

export const {
  setShowsError,
  setShowsGenres,
  setShowsGenresError,
  setShowsResult,
  setShowsSelection,
} = showsSlice.actions;
export const showsReducer = showsSlice.reducer;

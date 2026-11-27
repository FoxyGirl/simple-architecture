import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { SearchPage } from '~/types';
import { IDLE_SEARCH_STATE, type SearchState } from '~/utils';

const EMPTY_RESULT: SearchPage = {
  shows: [],
  page: 1,
  pageCount: 1,
  totalCount: 0,
  genres: [],
};

const showsSlice = createSlice({
  name: 'shows',
  // The store is the single source of truth for the selection: a fresh app
  // starts idle, and only the Tasks the Presenter runs ever change it.
  initialState: {
    selection: { ...IDLE_SEARCH_STATE },
    result: EMPTY_RESULT,
  },
  reducers: {
    // The Entity only stores what a Task fetched: the result region is
    // replaced wholesale, so superseded data can never linger, while the
    // selection the run belongs to stays untouched.
    replaceSearchResult(state, action: PayloadAction<SearchPage>) {
      state.result = action.payload;
    },
    // A Task dispatches the whole next selection computed by a shared
    // transition (withSearch / withGenre / withPage), so a stale field can
    // never linger from a previous view.
    replaceSearchState(state, action: PayloadAction<SearchState>) {
      state.selection = action.payload;
    },
  },
});

export const { replaceSearchResult, replaceSearchState } = showsSlice.actions;
export const showsReducer = showsSlice.reducer;

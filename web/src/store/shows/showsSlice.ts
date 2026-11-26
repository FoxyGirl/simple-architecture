import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { SearchPage } from '~/types';
import type { SearchState } from '~/utils';

import { initializeSearchState } from './initialize';

const EMPTY_RESULT: SearchPage = {
  shows: [],
  page: 1,
  pageCount: 1,
  totalCount: 0,
  genres: [],
};

const showsSlice = createSlice({
  name: 'shows',
  // The URL seeds the selection once, when the store is created; after that
  // the store is the single source of truth and the URL mirrors it.
  initialState: {
    selection: initializeSearchState(),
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

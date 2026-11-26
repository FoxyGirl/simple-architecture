import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { initializeSearchState } from './initialize';
import type { SearchState } from './types';

const searchSlice = createSlice({
  name: 'search',
  // The URL seeds the selection once, when the store is created; after that
  // the store is the single source of truth and the URL mirrors it.
  initialState: initializeSearchState(),
  reducers: {
    // A Task dispatches the whole next selection computed by a shared
    // transition (withSearch / withGenre / withPage), so a stale field can
    // never linger from a previous view.
    replaceSearchState(
      _state,
      action: PayloadAction<SearchState>,
    ): SearchState {
      return action.payload;
    },
  },
});

export const { replaceSearchState } = searchSlice.actions;
export const searchReducer = searchSlice.reducer;

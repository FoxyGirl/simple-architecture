import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { FavoritesListSnapshot, FavoritesSummary } from '~/types';

import type { FavoritesSelection, FavoritesState } from './types';

const EMPTY_SELECTION: FavoritesSelection = { page: 1 };

const EMPTY_STATE: FavoritesState = {
  selection: EMPTY_SELECTION,
  ids: [],
  pendingToggleIds: [],
  shows: null,
  totalCount: 0,
};

const favoritesSlice = createSlice({
  name: 'favorites',
  // The store is the single source of truth for the requested page: a fresh
  // app starts on the first page, and only the page Task ever changes it.
  initialState: EMPTY_STATE,
  reducers: {
    // The requested page region: a Task writes it together with the load it
    // describes, so the payload and overlay regions are never touched.
    replaceFavoritesSelection(
      state,
      action: PayloadAction<FavoritesSelection>,
    ) {
      state.selection = action.payload;
    },
    // Backend-synced state: the summary and the backend-owned part of the
    // fetched list envelope store their payloads verbatim — the backend is
    // the source of truth, so nothing is merged or recomputed client-side.
    // The optimistic overlay of the in-flight toggles is applied on top of
    // the verbatim ids by the selectors, never stored into them.
    replaceFavoritesSummary(state, action: PayloadAction<FavoritesSummary>) {
      state.ids = action.payload.ids;
    },
    replaceFavoritesListSnapshot(
      state,
      action: PayloadAction<FavoritesListSnapshot>,
    ) {
      state.shows = action.payload.shows;
      state.totalCount = action.payload.totalCount;
    },
    setPendingToggleIds(state, action: PayloadAction<number[]>) {
      state.pendingToggleIds = action.payload;
    },
    // The auth Tasks reset the Entity on sign-in, logout and a failed boot
    // restore, so no ids, pending overlay, list snapshot or page selection of
    // a previous user survives a user switch.
    clearFavorites: () => ({ ...EMPTY_STATE, selection: { page: 1 } }),
  },
});

export const {
  clearFavorites,
  replaceFavoritesListSnapshot,
  replaceFavoritesSelection,
  replaceFavoritesSummary,
  setPendingToggleIds,
} = favoritesSlice.actions;
export const favoritesReducer = favoritesSlice.reducer;

import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { FavoritesListSnapshot, FavoritesSummary } from '~/types';

import { initializeFavoritesSelection } from './initialize';
import type {
  FavoritesSelection,
  FavoritesState,
  PendingToggle,
} from './types';

const EMPTY_SELECTION: FavoritesSelection = { page: 1 };

const EMPTY_STATE: FavoritesState = {
  selection: EMPTY_SELECTION,
  ids: [],
  pendingToggles: {},
  shows: null,
  totalCount: 0,
};

const favoritesSlice = createSlice({
  name: 'favorites',
  // The URL seeds the requested page once, when the store is created; after
  // that the store is the single source of truth and the URL mirrors it.
  initialState: {
    ...EMPTY_STATE,
    selection: initializeFavoritesSelection(),
  },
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
    // Transient overlay: the toggle Task marks a write in flight with its
    // optimistic target and settles it when the request completes — a
    // success replaces the ids with the backend summary, a failure simply
    // drops the mark, which restores the mirrored ids (the rollback).
    beginFavoriteToggle(state, action: PayloadAction<PendingToggle>) {
      state.pendingToggles[action.payload.id] = action.payload.target;
    },
    settleFavoriteToggle(state, action: PayloadAction<number>) {
      delete state.pendingToggles[action.payload];
    },
    // The auth Tasks reset the Entity on sign-in, logout and a failed boot
    // restore, so no ids, pending overlay, list snapshot or page selection of
    // a previous user survives a user switch.
    clearFavorites: () => ({ ...EMPTY_STATE, selection: { page: 1 } }),
  },
});

export const {
  beginFavoriteToggle,
  clearFavorites,
  replaceFavoritesListSnapshot,
  replaceFavoritesSelection,
  replaceFavoritesSummary,
  settleFavoriteToggle,
} = favoritesSlice.actions;
export const favoritesReducer = favoritesSlice.reducer;

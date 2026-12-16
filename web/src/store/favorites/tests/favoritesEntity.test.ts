import { configureStore } from '@reduxjs/toolkit';
import { beforeEach, describe, expect, it } from 'vitest';

import type { Show } from '~/types/show';

import { analyticsReducer } from '../../analytics';
import { featureFlagsReducer } from '../../featureFlags';
import { showsReducer } from '../../shows';
import { sessionReducer } from '../../session';
import { ticketPurchaseReducer } from '../../ticketPurchase';
import { ticketsReducer } from '../../tickets';
import {
  favoritesReducer,
  setFavorites,
  setFavoritesIds,
  selectFavoriteIds,
  selectFavoritesCount,
  selectFavoriteShows,
  selectFavoritesHasLoaded,
  selectFavoritesTotalCount,
  selectPendingFavoriteIds,
  setPendingToggleIds,
} from '..';

const show = (id: number, name: string): Show =>
  ({ id, name, genres: ['Drama'] }) as Show;

// A store owning the favorites entity: the Entity is independent of any
// other module, so its suite exercises it in isolation. The shows and session
// reducers are mounted only because the RootState selectors are typed against
// the whole store shape.
const createTestStore = () =>
  configureStore({
    reducer: {
      favorites: favoritesReducer,
      featureFlags: featureFlagsReducer,
      shows: showsReducer,
      session: sessionReducer,
      analytics: analyticsReducer,
      ticketPurchase: ticketPurchaseReducer,
      tickets: ticketsReducer,
    },
  });

describe('favorites entity', () => {
  let store: ReturnType<typeof createTestStore>;

  beforeEach(() => {
    store = createTestStore();
  });

  it('starts with no favorites and no fetched page', () => {
    expect(store.getState().favorites).toEqual({
      selection: { page: 1 },
      ids: [],
      pendingToggleIds: [],
      shows: null,
      totalCount: 0,
    });
    expect(selectFavoritesHasLoaded(store.getState())).toBe(false);
  });

  it('setFavoritesIds stores the ids verbatim and derives the count', () => {
    store.dispatch(setFavoritesIds({ count: 2, ids: [7, 3] }));

    expect(selectFavoriteIds(store.getState())).toEqual([7, 3]);
    expect(selectFavoritesCount(store.getState())).toBe(2);
  });

  it('setFavorites stores the fetched shows and total count verbatim', () => {
    const shows = [show(1, 'Show One'), show(2, 'Show Two')];

    store.dispatch(setFavorites({ shows, totalCount: 5 }));

    expect(selectFavoriteShows(store.getState())).toEqual(shows);
    expect(selectFavoritesTotalCount(store.getState())).toBe(5);
    expect(selectFavoritesHasLoaded(store.getState())).toBe(true);
  });

  it('setPendingToggleIds records the in-flight ids without touching the summary', () => {
    store.dispatch(setFavoritesIds({ count: 2, ids: [7, 3] }));

    store.dispatch(setPendingToggleIds([5, 7]));

    expect(selectFavoriteIds(store.getState())).toEqual([7, 3]);
    expect(selectFavoritesCount(store.getState())).toBe(2);
    expect(selectPendingFavoriteIds(store.getState())).toEqual([5, 7]);

    store.dispatch(setPendingToggleIds([]));

    expect(selectPendingFavoriteIds(store.getState())).toEqual([]);
    expect(selectFavoriteIds(store.getState())).toEqual([7, 3]);
  });

  it('stores a summary replaced while a toggle is pending verbatim', () => {
    store.dispatch(setFavoritesIds({ count: 1, ids: [7] }));
    store.dispatch(setPendingToggleIds([5]));

    // The Task owns the optimistic summary; the Entity only mirrors what it
    // receives and keeps the pending registry independent of the ids.
    store.dispatch(setFavoritesIds({ count: 0, ids: [] }));

    expect(selectFavoriteIds(store.getState())).toEqual([]);
    expect(selectPendingFavoriteIds(store.getState())).toEqual([5]);
  });
});

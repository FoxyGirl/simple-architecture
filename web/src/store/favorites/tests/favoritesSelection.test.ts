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
  clearFavorites,
  favoritesReducer,
  setFavorites,
  setFavoritesSelection,
  setFavoritesIds,
  selectFavoriteShows,
  selectFavoritesCount,
  selectFavoritesPage,
} from '..';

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

const show = (id: number): Show => ({ id, name: `Show ${id}` }) as Show;

describe('favorites initial selection', () => {
  it('starts from the first page', () => {
    expect(favoritesReducer(undefined, { type: 'init' }).selection).toEqual({
      page: 1,
    });
  });
});

describe('favorites selection region', () => {
  let store: ReturnType<typeof createTestStore>;

  beforeEach(() => {
    store = createTestStore();
  });

  it('writes the selection without touching the payload or the overlay', () => {
    const shows = [show(1)];
    store.dispatch(setFavoritesIds({ count: 1, ids: [1] }));
    store.dispatch(setFavorites({ shows, totalCount: 4 }));

    store.dispatch(setFavoritesSelection({ page: 2 }));

    expect(selectFavoritesPage(store.getState())).toBe(2);
    expect(selectFavoriteShows(store.getState())).toBe(shows);
    expect(selectFavoritesCount(store.getState())).toBe(1);
  });

  it('clearing the favorites resets the selection to the first page', () => {
    store.dispatch(setFavoritesSelection({ page: 3 }));

    store.dispatch(clearFavorites());

    expect(selectFavoritesPage(store.getState())).toBe(1);
    expect(store.getState().favorites).toEqual({
      selection: { page: 1 },
      ids: [],
      pendingToggleIds: [],
      shows: null,
      totalCount: 0,
    });
  });
});

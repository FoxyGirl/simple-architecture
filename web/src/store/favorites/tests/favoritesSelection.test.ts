import { configureStore } from '@reduxjs/toolkit';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Show } from '~/types';

import { showsReducer } from '../../shows';
import { sessionReducer } from '../../session';
import {
  clearFavorites,
  favoritesReducer,
  initializeFavoritesSelection,
  replaceFavoritesListSnapshot,
  replaceFavoritesSelection,
  replaceFavoritesSummary,
  selectFavoriteShows,
  selectFavoritesCount,
  selectFavoritesPage,
} from '..';

/** Point jsdom at the URL a page would boot with. */
const bootAt = (path: string) => {
  window.history.replaceState(null, '', path);
};

const createTestStore = () =>
  configureStore({
    reducer: {
      favorites: favoritesReducer,
      shows: showsReducer,
      session: sessionReducer,
    },
  });

const show = (id: number): Show => ({ id, name: `Show ${id}` }) as Show;

describe('initializeFavoritesSelection', () => {
  afterEach(() => bootAt('/'));

  it('reads the page from the URL on the favorites route', () => {
    bootAt('/favorites?page=2');

    expect(initializeFavoritesSelection()).toEqual({ page: 2 });
  });

  it('ignores a page parameter on other routes', () => {
    bootAt('/?page=2');

    expect(initializeFavoritesSelection()).toEqual({ page: 1 });
  });

  it('defaults an invalid page to the first', () => {
    bootAt('/favorites?page=abc');

    expect(initializeFavoritesSelection()).toEqual({ page: 1 });
  });

  it('seeds the selection when the Entity module is created', async () => {
    bootAt('/favorites?page=2');
    vi.resetModules();

    const booted = await import('..');

    expect(
      booted.favoritesReducer(undefined, { type: 'init' }).selection,
    ).toEqual({ page: 2 });
  });
});

describe('favorites selection region', () => {
  let store: ReturnType<typeof createTestStore>;

  beforeEach(() => {
    store = createTestStore();
  });

  it('writes the selection without touching the payload or the overlay', () => {
    const shows = [show(1)];
    store.dispatch(replaceFavoritesSummary({ count: 1, ids: [1] }));
    store.dispatch(replaceFavoritesListSnapshot({ shows, totalCount: 4 }));

    store.dispatch(replaceFavoritesSelection({ page: 2 }));

    expect(selectFavoritesPage(store.getState())).toBe(2);
    expect(selectFavoriteShows(store.getState())).toBe(shows);
    expect(selectFavoritesCount(store.getState())).toBe(1);
  });

  it('clearing the favorites resets the selection to the first page', () => {
    store.dispatch(replaceFavoritesSelection({ page: 3 }));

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

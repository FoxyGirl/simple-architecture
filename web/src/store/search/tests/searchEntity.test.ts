import { configureStore } from '@reduxjs/toolkit';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { favoritesReducer } from '../../favorites';
import { sessionReducer } from '../../session';
import { showsReducer } from '../../shows';
import {
  initializeSearchState,
  replaceSearchState,
  searchReducer,
  selectSearchGenre,
  selectSearchQuery,
  selectSearchState,
  selectSelectedPage,
} from '..';

/** Point jsdom at the URL a page would boot with. */
const bootAt = (search: string) => {
  window.history.replaceState(null, '', `/${search}`);
};

// A store owning the search entity: the Entity is independent of any other
// module, so its suite exercises it in isolation. The other reducers are
// mounted only because the RootState selectors are typed against the whole
// store shape.
const createTestStore = () =>
  configureStore({
    reducer: {
      search: searchReducer,
      shows: showsReducer,
      favorites: favoritesReducer,
      session: sessionReducer,
    },
  });

const selection = { search: 'world', genre: 'Drama', page: 2 };

describe('initializeSearchState', () => {
  afterEach(() => bootAt(''));

  it('parses the applied selection from the boot URL', () => {
    bootAt('?search=world&genre=Drama&page=2');

    expect(initializeSearchState()).toEqual(selection);
  });

  it('falls back to the defaults for a bare URL', () => {
    bootAt('');

    expect(initializeSearchState()).toEqual({
      search: '',
      genre: 'All genres',
      page: 1,
    });
  });

  it('trims the search and defaults invalid values', () => {
    bootAt('?search=+office+&page=abc');

    expect(initializeSearchState()).toEqual({
      search: 'office',
      genre: 'All genres',
      page: 1,
    });
  });

  it('seeds the slice from the URL when the Entity module is created', async () => {
    bootAt('?search=world&genre=Drama&page=2');
    vi.resetModules();

    const booted = await import('..');

    expect(booted.searchReducer(undefined, { type: 'init' })).toEqual(
      selection,
    );
  });
});

describe('search entity', () => {
  let store: ReturnType<typeof createTestStore>;

  beforeEach(() => {
    store = createTestStore();
  });

  it('replaces the whole selection on every write', () => {
    store.dispatch(replaceSearchState(selection));
    expect(store.getState().search).toEqual(selection);

    store.dispatch(
      replaceSearchState({ search: 'friends', genre: 'All genres', page: 1 }),
    );
    expect(store.getState().search).toEqual({
      search: 'friends',
      genre: 'All genres',
      page: 1,
    });
  });

  it('holds no request-status or UI-related field', () => {
    store.dispatch(replaceSearchState(selection));

    expect(Object.keys(store.getState().search).sort()).toEqual([
      'genre',
      'page',
      'search',
    ]);
  });

  it('exposes the selection through selectors', () => {
    store.dispatch(replaceSearchState(selection));
    const state = store.getState();

    expect(selectSearchState(state)).toEqual(selection);
    expect(selectSearchQuery(state)).toBe('world');
    expect(selectSearchGenre(state)).toBe('Drama');
    expect(selectSelectedPage(state)).toBe(2);
  });
});

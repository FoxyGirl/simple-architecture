import { configureStore } from '@reduxjs/toolkit';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { SearchPage } from '~/types';

import { favoritesReducer } from '../../favorites';
import { sessionReducer } from '../../session';
import {
  initializeSearchState,
  replaceSearchResult,
  replaceSearchState,
  selectSearchGenre,
  selectSearchQuery,
  selectSearchState,
  selectSelectedPage,
  showsReducer,
} from '..';

/** Point jsdom at the URL a page would boot with. */
const bootAt = (search: string) => {
  window.history.replaceState(null, '', `/${search}`);
};

const createTestStore = () =>
  configureStore({
    reducer: {
      shows: showsReducer,
      favorites: favoritesReducer,
      session: sessionReducer,
    },
  });

const selection = { search: 'world', genre: 'Drama', page: 2 };

const result: SearchPage = {
  shows: [],
  page: 3,
  pageCount: 5,
  totalCount: 11,
  genres: ['Comedy'],
};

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

  it('seeds the selection when the Entity module is created', async () => {
    bootAt('?search=world&genre=Drama&page=2');
    vi.resetModules();

    const booted = await import('..');

    expect(booted.showsReducer(undefined, { type: 'init' }).selection).toEqual(
      selection,
    );
  });
});

describe('shows selection region', () => {
  let store: ReturnType<typeof createTestStore>;

  beforeEach(() => {
    store = createTestStore();
  });

  it('replaces the whole selection on every write', () => {
    store.dispatch(replaceSearchState(selection));
    expect(store.getState().shows.selection).toEqual(selection);

    store.dispatch(
      replaceSearchState({ search: 'friends', genre: 'All genres', page: 1 }),
    );
    expect(store.getState().shows.selection).toEqual({
      search: 'friends',
      genre: 'All genres',
      page: 1,
    });
  });

  it('exposes the selection through selectors', () => {
    store.dispatch(replaceSearchState(selection));
    const state = store.getState();

    expect(selectSearchState(state)).toEqual(selection);
    expect(selectSearchQuery(state)).toBe('world');
    expect(selectSearchGenre(state)).toBe('Drama');
    expect(selectSelectedPage(state)).toBe(2);
  });

  it('leaves the result untouched when the selection changes', () => {
    store.dispatch(replaceSearchResult(result));
    store.dispatch(replaceSearchState(selection));

    expect(store.getState().shows.result).toEqual(result);
  });
});

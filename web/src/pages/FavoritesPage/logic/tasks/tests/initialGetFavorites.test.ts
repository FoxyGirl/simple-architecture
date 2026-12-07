import { beforeEach, describe, expect, it, vi } from 'vitest';

import { STATUS } from '~/constants';

import { requestJson } from '~/libs/apiClient';
import { store } from '~/store';
import {
  selectFavoriteShows,
  selectFavoritesPage,
  setFavoritesSelection,
} from '~/store/favorites';
import { favoritesPageRequests, stubApi } from '~/test/api-mock';
import type { FavoritesListPage, Show } from '~/types';

import { initialGetFavorites } from '../initialGetFavorites';

vi.mock('~/libs/apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/apiClient')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

const listPage: FavoritesListPage = {
  shows: [{ id: 1, name: 'Show One', genres: ['Drama'] } as Show],
  page: 1,
  pageCount: 2,
  totalCount: 4,
};

describe('initialGetFavorites Task', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(setFavoritesSelection({ page: 1 }));
  });

  it('opens the first page of a fresh store and returns its load outcome', async () => {
    stubApi(api, { favoritesPage: () => listPage });

    const result = await initialGetFavorites();

    expect(favoritesPageRequests(api)).toEqual([1]);
    expect(selectFavoritesPage(store.getState())).toBe(1);
    expect(selectFavoriteShows(store.getState())).toEqual(listPage.shows);
    expect(result).toEqual({ status: STATUS.SUCCESS, list: listPage });
  });

  it('opens the stored selection page', async () => {
    // The boot hydration seeded the page from the URL mirror (or the previous
    // in-app visit left it here); the Task must not reset it.
    store.dispatch(setFavoritesSelection({ page: 2 }));
    stubApi(api, { favoritesPage: () => ({ ...listPage, page: 2 }) });

    await initialGetFavorites();

    expect(favoritesPageRequests(api)).toEqual([2]);
    expect(selectFavoritesPage(store.getState())).toBe(2);
  });
});

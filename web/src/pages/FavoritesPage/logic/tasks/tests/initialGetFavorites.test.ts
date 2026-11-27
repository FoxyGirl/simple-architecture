import { beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/api/request';
import { store } from '~/store';
import {
  selectFavoriteShows,
  selectFavoritesPage,
  setFavoritesSelection,
} from '~/store/favorites';
import { favoritesPageRequests, stubApi } from '~/test/api-mock';
import type { FavoritesListPage, Show } from '~/types';

import { initialGetFavorites } from '../initialGetFavorites';

vi.mock('~/api/request', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/api/request')>();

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
  });

  it('opens the first page and returns its load outcome', async () => {
    stubApi(api, { favoritesPage: () => listPage });

    const result = await initialGetFavorites();

    expect(favoritesPageRequests(api)).toEqual([1]);
    expect(selectFavoritesPage(store.getState())).toBe(1);
    expect(selectFavoriteShows(store.getState())).toEqual(listPage.shows);
    expect(result).toEqual({ status: 'success', list: listPage });
  });

  it('replaces a stored selection with the first page', async () => {
    store.dispatch(setFavoritesSelection({ page: 3 }));
    stubApi(api, { favoritesPage: () => listPage });

    await initialGetFavorites();

    expect(favoritesPageRequests(api)).toEqual([1]);
    expect(selectFavoritesPage(store.getState())).toBe(1);
  });
});

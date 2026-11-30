import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { STATUS } from '~/constants';

import { requestJson } from '~/api/request';
import { store } from '~/store';
import { selectFavoriteShows, selectFavoritesPage } from '~/store/favorites';
import { favoritesPageRequests, stubApi } from '~/test/api-mock';
import type { FavoritesListPage, Show } from '~/types';

import { applyFavoritesPage } from '../applyFavoritesPage';

vi.mock('~/api/request', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/api/request')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

const listPage: FavoritesListPage = {
  shows: [{ id: 4, name: 'Show Four', genres: ['Drama'] } as Show],
  page: 2,
  pageCount: 2,
  totalCount: 4,
};

describe('applyFavoritesPage Task', () => {
  beforeEach(() => {
    api.mockReset();
    window.history.replaceState(null, '', '/favorites');
  });

  afterEach(() => {
    window.history.replaceState(null, '', '/favorites');
  });

  it('stores the requested page and loads its list', async () => {
    stubApi(api, { favoritesPage: () => listPage });

    const result = await applyFavoritesPage(2);

    expect(selectFavoritesPage(store.getState())).toBe(2);
    expect(favoritesPageRequests(api)).toEqual([2]);
    expect(result).toEqual({ status: STATUS.SUCCESS, list: listPage });
    expect(selectFavoriteShows(store.getState())).toEqual(listPage.shows);
  });

  it('mirrors the requested page into the URL', async () => {
    stubApi(api, { favoritesPage: (page) => ({ ...listPage, page }) });

    await applyFavoritesPage(2);
    expect(window.location.search).toBe('?page=2');

    await applyFavoritesPage(1);
    expect(window.location.search).toBe('');
  });

  it('follows the backend clamp for a page beyond the last', async () => {
    stubApi(api, { favoritesPage: () => ({ ...listPage, page: 2 }) });

    const result = await applyFavoritesPage(99);

    expect(favoritesPageRequests(api)).toEqual([99]);
    expect(result).toEqual({
      status: STATUS.SUCCESS,
      list: { ...listPage, page: 2 },
    });
    // Selection and mirror follow the page that was actually served.
    expect(selectFavoritesPage(store.getState())).toBe(2);
    expect(window.location.search).toBe('?page=2');
  });

  it('stores the page before the request starts', async () => {
    let pageAtRequest: number | undefined;
    stubApi(api, {
      favoritesPage: () => {
        pageAtRequest = selectFavoritesPage(store.getState());

        return listPage;
      },
    });

    await applyFavoritesPage(2);

    expect(pageAtRequest).toBe(2);
  });

  it('reports the failure without a list snapshot', async () => {
    stubApi(api, {
      favoritesPage: () => {
        throw new Error('offline');
      },
    });

    const result = await applyFavoritesPage(3);

    expect(selectFavoritesPage(store.getState())).toBe(3);
    expect(result).toEqual({ status: STATUS.ERROR, message: 'offline' });
    // The mirror shows the requested page: a retry re-runs the same request.
    expect(window.location.search).toBe('?page=3');
  });
});

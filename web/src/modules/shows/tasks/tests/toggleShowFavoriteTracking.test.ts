import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as analytics from '~/libs/analytics';
import { requestJson } from '~/libs/api';

import { store } from '~/store';
import { setFavoritesIds } from '~/store/favorites';

import type { FavoritesSummary, Show } from '~/types/show';

import { stubApi } from '~/test/api-mock';
import { toggleShowFavorite } from '../toggleShowFavorite';

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();

  return { ...actual, requestJson: vi.fn() };
});

vi.mock('~/libs/analytics', async (importOriginal) =>
  (await import('~/test/analytics-mock')).analyticsSpiesFactory(importOriginal),
);

const api = vi.mocked(requestJson);
const trackFavoriteToggle = vi.mocked(analytics.trackFavoriteToggle);

const show = (id: number, name: string): Show =>
  ({ id, name, genres: ['Drama'] }) as Show;

const added: FavoritesSummary = { count: 1, ids: [1] };

describe('toggleShowFavorite tracking', () => {
  beforeEach(() => {
    api.mockReset();
    trackFavoriteToggle.mockClear();
    store.dispatch(setFavoritesIds({ count: 0, ids: [] }));
  });

  it('records favorite_add for a show that was not a favorite', async () => {
    stubApi(api, { addFavorite: () => added });

    await toggleShowFavorite(show(1, 'Show One'), false);

    expect(trackFavoriteToggle).toHaveBeenCalledTimes(1);
    expect(trackFavoriteToggle).toHaveBeenCalledWith(show(1, 'Show One'), true);
  });

  it('records favorite_remove for a favorited show', async () => {
    stubApi(api, { removeFavorite: () => ({ count: 0, ids: [] }) });

    await toggleShowFavorite(show(1, 'Show One'), true);

    expect(trackFavoriteToggle).toHaveBeenCalledWith(
      show(1, 'Show One'),
      false,
    );
  });

  it('records the toggle even when the backend write fails', async () => {
    stubApi(api, {
      addFavorite: () => {
        throw new Error('offline');
      },
    });

    await toggleShowFavorite(show(2, 'Show Two'), false);

    expect(trackFavoriteToggle).toHaveBeenCalledWith(show(2, 'Show Two'), true);
  });
});

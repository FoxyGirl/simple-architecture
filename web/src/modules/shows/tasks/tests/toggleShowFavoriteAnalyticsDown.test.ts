import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { configureAnalytics, resetAnalytics } from '~/libs/analytics';
import { requestJson } from '~/libs/api';

import { store } from '~/store';
import { setFavoritesIds } from '~/store/favorites';

import type { Show } from '~/types/show';

import { STATUS } from '~/constants';

import { notify } from '~/features/notification';
import { stubApi } from '~/test/api-mock';
import { toggleShowFavorite } from '../toggleShowFavorite';

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();

  return { ...actual, requestJson: vi.fn() };
});
vi.mock('~/features/notification', () => ({
  notify: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
}));

const api = vi.mocked(requestJson);

describe('toggleShowFavorite with analytics down', () => {
  beforeEach(() => {
    api.mockReset();
    vi.mocked(notify.error).mockClear();
    store.dispatch(setFavoritesIds({ count: 0, ids: [] }));
  });

  afterEach(resetAnalytics);

  it('completes the toggle while the ingest transport rejects', async () => {
    configureAnalytics({
      endpoint: '/api/analytics/events',
      flushThreshold: 1,
      transport: async () => {
        throw new Error('ingest down');
      },
    });
    stubApi(api, { addFavorite: () => ({ count: 1, ids: [1] }) });

    const result = await toggleShowFavorite(
      { id: 1, name: 'Show One', genres: ['Drama'] } as Show,
      false,
    );

    expect(result.status).toBe(STATUS.SUCCESS);
    expect(notify.error).not.toHaveBeenCalled();
  });
});

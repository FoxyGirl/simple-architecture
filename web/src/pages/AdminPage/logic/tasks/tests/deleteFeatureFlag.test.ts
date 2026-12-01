import { beforeEach, describe, expect, it, vi } from 'vitest';

import { STATUS } from '~/constants';

import { ApiError } from '~/api/errors';
import { requestJson } from '~/api/request';
import { store } from '~/store';
import { selectFeatureFlags, setFeatureFlags } from '~/store/featureFlags';
import { apiCalls } from '~/test/api-mock';
import { stubFeatureFlagsApi } from '~/test/feature-flags-api-mock';

import { deleteFeatureFlag } from '../deleteFeatureFlag';

vi.mock('~/api/request', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/api/request')>();
  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

describe('deleteFeatureFlag task', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(
      setFeatureFlags({ isNeonCardsEnabled: true, isShowDetailsEnabled: true }),
    );
  });

  it('DELETEs the flag and stores the returned full flag object', async () => {
    const updated = { isShowDetailsEnabled: true };

    stubFeatureFlagsApi(api, { deleteFeatureFlag: () => updated });

    const result = await deleteFeatureFlag('isNeonCardsEnabled');

    expect(apiCalls(api)).toEqual([
      expect.objectContaining({
        path: '/api/feature-flags/isNeonCardsEnabled',
        method: 'DELETE',
      }),
    ]);
    expect(result).toEqual({ status: STATUS.SUCCESS });
    expect(selectFeatureFlags(store.getState())).toBe(updated);
  });

  it('a failed delete carries the backend message and dispatches nothing', async () => {
    stubFeatureFlagsApi(api, {
      deleteFeatureFlag: () => {
        throw new ApiError('Feature flag not found', 404);
      },
    });

    const before = selectFeatureFlags(store.getState());
    const result = await deleteFeatureFlag('noSuchFlag');

    expect(result).toEqual({
      status: STATUS.ERROR,
      message: 'Feature flag not found',
    });
    expect(selectFeatureFlags(store.getState())).toBe(before);
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { STATUS } from '~/constants';

import { ApiError } from '~/api/errors';
import { requestJson } from '~/api/request';
import { store } from '~/store';
import { selectFeatureFlags, setFeatureFlags } from '~/store/featureFlags';
import { apiCalls } from '~/test/api-mock';
import { stubFeatureFlagsApi } from '~/test/feature-flags-api-mock';

import { fetchFeatureFlags } from '../fetchFeatureFlags';

vi.mock('~/api/request', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/api/request')>();
  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

describe('fetchFeatureFlags task', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(setFeatureFlags({ isNeonCardsEnabled: true }));
  });

  it('GETs the full flag list and stores the answer verbatim', async () => {
    const flags = { isNeonCardsEnabled: false, isShowDetailsEnabled: true };

    stubFeatureFlagsApi(api, { featureFlags: () => flags });

    const result = await fetchFeatureFlags();

    expect(apiCalls(api)).toEqual([
      expect.objectContaining({ path: '/api/feature-flags', method: 'GET' }),
    ]);
    expect(result).toEqual({ status: STATUS.SUCCESS });
    expect(selectFeatureFlags(store.getState())).toBe(flags);
  });

  it('reports the failure and leaves the stored flags unchanged', async () => {
    stubFeatureFlagsApi(api, {
      featureFlags: () => {
        throw new ApiError('Feature flags unavailable', 500);
      },
    });

    const before = selectFeatureFlags(store.getState());
    const result = await fetchFeatureFlags();

    expect(result).toEqual({
      status: STATUS.ERROR,
      message: 'Feature flags unavailable',
    });
    expect(selectFeatureFlags(store.getState())).toBe(before);
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { STATUS } from '~/constants';

import { ApiError } from '~/api/errors';
import { requestJson } from '~/api/request';
import { store } from '~/store';
import { selectFeatureFlags, setFeatureFlags } from '~/store/featureFlags';
import { apiCalls } from '~/test/api-mock';
import { stubFeatureFlagsApi } from '~/test/feature-flags-api-mock';

import { createFeatureFlag } from '../createFeatureFlag';

vi.mock('~/api/request', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/api/request')>();
  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

describe('createFeatureFlag task', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(setFeatureFlags({ isNeonCardsEnabled: true }));
  });

  it('POSTs the name and initial value and stores the returned full flag object', async () => {
    const updated = { isNeonCardsEnabled: true, isNewEnabled: false };

    stubFeatureFlagsApi(api, { createFeatureFlag: () => updated });

    const result = await createFeatureFlag('isNewEnabled', false);

    expect(apiCalls(api)).toEqual([
      expect.objectContaining({
        path: '/api/feature-flags',
        method: 'POST',
        body: { name: 'isNewEnabled', value: false },
      }),
    ]);
    expect(result).toEqual({ status: STATUS.SUCCESS });
    expect(selectFeatureFlags(store.getState())).toBe(updated);
  });

  it('a duplicate name carries the backend 409 message and dispatches nothing', async () => {
    stubFeatureFlagsApi(api, {
      createFeatureFlag: () => {
        throw new ApiError('Feature flag already exists', 409);
      },
    });

    const before = selectFeatureFlags(store.getState());
    const result = await createFeatureFlag('isNeonCardsEnabled', true);

    expect(result).toEqual({
      status: STATUS.ERROR,
      message: 'Feature flag already exists',
    });
    expect(selectFeatureFlags(store.getState())).toBe(before);
  });
});

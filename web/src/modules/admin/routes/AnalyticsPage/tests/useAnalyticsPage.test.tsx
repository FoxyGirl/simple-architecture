import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError, requestJson } from '~/libs/api';

import { store } from '~/store';
import { selectAnalyticsUsers } from '~/store/analytics';
import { clearSession } from '~/store/session';

import { notify } from '~/features/notification';
import { stubAnalyticsApi } from '~/test/analytics-api-mock';
import { useAnalyticsPage } from '../logic/useAnalyticsPage';
import { USERS, wrapper } from './fixtures';

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();
  return { ...actual, requestJson: vi.fn() };
});

vi.mock('~/features/notification', () => ({
  notify: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    loading: vi.fn(),
    promise: vi.fn(),
  },
}));

const api = vi.mocked(requestJson);

describe('useAnalyticsPage presenter', () => {
  beforeEach(() => {
    api.mockReset();
    vi.mocked(notify.error).mockClear();
    store.dispatch(clearSession());
  });

  it('loads the identity list once on mount', async () => {
    stubAnalyticsApi(api, { users: () => USERS });

    const { result } = renderHook(() => useAnalyticsPage(), { wrapper });

    expect(result.current.isUsersLoading).toBe(true);
    await waitFor(() => expect(result.current.isUsersLoading).toBe(false));
    expect(selectAnalyticsUsers(store.getState())).toEqual(USERS);
    expect(result.current.isUsersError).toBe(false);
  });

  it('reports a failed list load without toasting', async () => {
    stubAnalyticsApi(api, {
      users: () => {
        throw new ApiError('Analytics unavailable', 500);
      },
    });

    const { result } = renderHook(() => useAnalyticsPage(), { wrapper });

    await waitFor(() => expect(result.current.isUsersError).toBe(true));
    expect(result.current.usersErrorMessage).toBe('Analytics unavailable');
    expect(notify.error).not.toHaveBeenCalled();
  });
});

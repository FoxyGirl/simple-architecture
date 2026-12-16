import { renderHook, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ANALYTICS_USER_KIND } from '~/constants';
import { ApiError, requestJson } from '~/libs/api';
import { notify } from '~/features/notification';
import { store } from '~/store';
import { selectAnalyticsUsers } from '~/store/analytics';
import { clearSession } from '~/store/session';
import { stubAnalyticsApi } from '~/test/analytics-api-mock';
import type { AnalyticsUserSummary } from '~/types/analytics';

import { useAnalyticsPage } from '../logic/useAnalyticsPage';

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

const at = (h: number, m: number, s: number): number =>
  new Date(2026, 11, 11, h, m, s).getTime();

const user = (
  id: string,
  eventCount: number,
  lastEventAt: number,
): AnalyticsUserSummary => ({
  id,
  kind: ANALYTICS_USER_KIND.USER,
  label: id,
  eventCount,
  lastEventAt,
});

const USERS: AnalyticsUserSummary[] = [
  user('admin@test.dev', 3, at(12, 4, 33)),
];

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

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

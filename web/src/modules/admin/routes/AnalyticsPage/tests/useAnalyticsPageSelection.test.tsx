import { act, renderHook, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as analytics from '~/libs/analytics';
import { ANALYTICS_USER_KIND } from '~/constants';
import { ApiError, requestJson } from '~/libs/api';
import { notify } from '~/features/notification';
import { store } from '~/store';
import {
  selectAnalyticsEvents,
  selectAnalyticsSelectedUserId,
  setAnalyticsSelection,
} from '~/store/analytics';
import { stubAnalyticsApi } from '~/test/analytics-api-mock';
import type { AnalyticsEvent, AnalyticsUserSummary } from '~/types/analytics';

import { useAnalyticsPage } from '../logic/useAnalyticsPage';

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();
  return { ...actual, requestJson: vi.fn() };
});

vi.mock('~/libs/analytics', async (importOriginal) => {
  const factory = (await import('~/test/analytics-mock')).analyticsSpiesFactory;
  return factory(importOriginal);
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

const USERS: AnalyticsUserSummary[] = [
  {
    id: 'admin@test.dev',
    kind: ANALYTICS_USER_KIND.USER,
    label: 'admin@test.dev',
    eventCount: 3,
    lastEventAt: at(12, 4, 33),
  },
];

const EVENTS: AnalyticsEvent[] = [
  {
    id: 'e1',
    userId: 'admin@test.dev',
    userKind: ANALYTICS_USER_KIND.USER,
    name: analytics.ANALYTICS_EVENT.PAGE_VIEW,
    payload: { path: '/' },
    timestamp: at(10, 2, 41),
  },
];

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

describe('useAnalyticsPage selection', () => {
  beforeEach(() => {
    api.mockReset();
    vi.mocked(analytics.trackAnalyticsUserSelect).mockClear();
    vi.mocked(notify.error).mockClear();
    store.dispatch(setAnalyticsSelection(null));
  });

  it('selecting a user loads the history and tracks the selection', async () => {
    stubAnalyticsApi(api, {
      users: () => USERS,
      history: (userId) => {
        expect(userId).toBe('admin@test.dev');
        return EVENTS;
      },
    });

    const { result } = renderHook(() => useAnalyticsPage(), { wrapper });
    await waitFor(() => expect(result.current.isUsersLoading).toBe(false));

    act(() => result.current.onSelectUser('admin@test.dev'));

    await waitFor(() => expect(result.current.isHistoryLoading).toBe(false));
    expect(selectAnalyticsSelectedUserId(store.getState())).toBe(
      'admin@test.dev',
    );
    expect(selectAnalyticsEvents(store.getState())).toEqual(EVENTS);
    expect(analytics.trackAnalyticsUserSelect).toHaveBeenCalledWith(
      'admin@test.dev',
    );
  });

  it('reports a failed history load without toasting', async () => {
    stubAnalyticsApi(api, {
      users: () => USERS,
      history: () => {
        throw new ApiError('History unavailable', 500);
      },
    });

    const { result } = renderHook(() => useAnalyticsPage(), { wrapper });
    await waitFor(() => expect(result.current.isUsersLoading).toBe(false));

    act(() => result.current.onSelectUser('admin@test.dev'));

    await waitFor(() => expect(result.current.isHistoryError).toBe(true));
    expect(result.current.historyErrorMessage).toBe('History unavailable');
    expect(notify.error).not.toHaveBeenCalled();
  });
});

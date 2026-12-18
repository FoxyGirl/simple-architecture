import { act, cleanup, renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as analytics from '~/libs/analytics';
import { ApiError, requestJson } from '~/libs/api';

import { store } from '~/store';
import { clearSession, setSession } from '~/store/session';

import { notify } from '~/features/notification';
import { stubApi } from '~/test/api-mock';
import { useAccountBar } from '../logic/useAccountBar';

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();
  return { ...actual, requestJson: vi.fn() };
});
vi.mock('~/features/notification', () => ({
  notify: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
}));
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    useLocation: () => ({ pathname: '/' }),
    useNavigate: () => vi.fn(),
  };
});
vi.mock('~/libs/analytics', async (importOriginal) =>
  (await import('~/test/analytics-mock')).analyticsSpiesFactory(importOriginal),
);

const api = vi.mocked(requestJson);
const trackSignOut = vi.mocked(analytics.trackSignOut);

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

const renderBar = () => renderHook(() => useAccountBar(), { wrapper });

describe('account bar sign-out tracking', () => {
  beforeEach(() => {
    api.mockReset();
    trackSignOut.mockClear();
    vi.mocked(notify.error).mockClear();
    store.dispatch(clearSession());
  });

  afterEach(cleanup);

  it('records sign_out after a successful logout', async () => {
    store.dispatch(setSession({ email: 'ada@example.com' }));
    stubApi(api, { logout: () => ({ email: null }) });
    const { result } = renderBar();

    await act(async () => {
      await result.current.onLogout();
    });

    expect(trackSignOut).toHaveBeenCalledTimes(1);
    expect(notify.error).not.toHaveBeenCalled();
  });

  it('a failed logout records nothing and keeps the toast', async () => {
    store.dispatch(setSession({ email: 'ada@example.com' }));
    stubApi(api, {
      logout: () => {
        throw new ApiError('offline', 500);
      },
    });
    const { result } = renderBar();

    await act(async () => {
      await result.current.onLogout();
    });

    expect(trackSignOut).not.toHaveBeenCalled();
    expect(notify.error).toHaveBeenCalledWith('offline');
  });
});

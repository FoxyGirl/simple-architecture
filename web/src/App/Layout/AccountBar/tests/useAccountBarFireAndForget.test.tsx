import { act, cleanup, renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { configureAnalytics, resetAnalytics } from '~/libs/analytics';
import { requestJson } from '~/libs/api';

import { store } from '~/store';
import { clearSession, selectSessionEmail, setSession } from '~/store/session';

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

const api = vi.mocked(requestJson);
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

// The real analytics domain runs against a transport that always fails:
// the sign-out flow must complete exactly as if analytics did not exist.
describe('useAccountBar with a failing analytics transport', () => {
  beforeEach(() => {
    api.mockReset();
    vi.mocked(notify.error).mockClear();
    store.dispatch(clearSession());
    configureAnalytics({
      endpoint: '/api/analytics/events',
      flushThreshold: 1,
      transport: async () => {
        throw new Error('ingest down');
      },
    });
  });

  afterEach(() => {
    resetAnalytics();
    cleanup();
  });

  it('logout completes, clears the session and shows no toast', async () => {
    store.dispatch(setSession({ email: 'ada@example.com' }));
    stubApi(api, { logout: () => ({ email: null }) });
    const { result } = renderHook(() => useAccountBar(), { wrapper });

    await act(async () => {
      await result.current.onLogout();
    });

    expect(selectSessionEmail(store.getState())).toBeNull();
    expect(result.current.account).toEqual({ kind: 'guest' });
    expect(notify.error).not.toHaveBeenCalled();
  });
});

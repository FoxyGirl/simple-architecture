import { act, cleanup, renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError, requestJson } from '~/libs/api';

import { store } from '~/store';
import { setFavoritesIds, selectFavoriteIds } from '~/store/favorites';
import { clearSession, setSession, selectSessionEmail } from '~/store/session';

import { notify } from '~/features/notification';
import { apiCalls, stubApi } from '~/test/api-mock';
import { useAccountBar } from '../logic/useAccountBar';

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();
  return { ...actual, requestJson: vi.fn() };
});
vi.mock('~/features/notification', () => ({
  notify: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
}));

const api = vi.mocked(requestJson);

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

const renderBar = () => renderHook(() => useAccountBar(), { wrapper });

describe('useAccountBar', () => {
  beforeEach(() => {
    api.mockReset();
    vi.mocked(notify.error).mockClear();
    store.dispatch(clearSession());
    store.dispatch(setFavoritesIds({ count: 0, ids: [] }));
  });

  afterEach(() => {
    cleanup();
  });

  it('exposes the guest account while signed out', () => {
    const { result } = renderBar();

    expect(result.current.account).toEqual({ kind: 'guest' });
  });

  it('exposes the signed-in email and logs out through the Task', async () => {
    store.dispatch(setSession({ email: 'ada@example.com' }));
    store.dispatch(setFavoritesIds({ count: 1, ids: [7] }));
    stubApi(api, { logout: () => ({ email: null }) });
    const { result } = renderBar();

    expect(result.current.account).toEqual({
      kind: 'user',
      email: 'ada@example.com',
    });

    await act(async () => {
      await result.current.onLogout();
    });

    expect(apiCalls(api)).toEqual([
      expect.objectContaining({ path: '/api/auth/logout', method: 'POST' }),
    ]);
    expect(selectSessionEmail(store.getState())).toBeNull();
    expect(selectFavoriteIds(store.getState())).toEqual([]);
  });

  it('keeps the session and reports a failed logout', async () => {
    store.dispatch(setSession({ email: 'ada@example.com' }));
    stubApi(api, {
      logout: () => {
        throw new ApiError('Logout failed', 500);
      },
    });
    const { result } = renderBar();

    await act(async () => {
      await result.current.onLogout();
    });

    expect(selectSessionEmail(store.getState())).toBe('ada@example.com');
    expect(notify.error).toHaveBeenCalledWith('Logout failed');
  });
});

import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError, requestJson } from '~/libs/api';

import { store } from '~/store';
import { clearSession } from '~/store/session';

import { apiCalls, stubApi } from '~/test/api-mock';
import { useRoutes } from '../logic/useRoutes';

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();
  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>
    <MemoryRouter>{children}</MemoryRouter>
  </Provider>
);

describe('useRoutes', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(clearSession());
  });

  afterEach(cleanup);

  it('restores the session on mount and reports readiness', async () => {
    stubApi(api, { authMe: () => ({ email: 'ada@example.com' }) });

    const { result } = renderHook(() => useRoutes(), { wrapper });

    expect(result.current.isSessionReady).toBe(false);

    await waitFor(() => expect(result.current.isSessionReady).toBe(true));

    expect(result.current.isAuthenticated).toBe(true);
    expect(apiCalls(api)).toEqual([
      expect.objectContaining({ path: '/api/auth/me', method: 'GET' }),
    ]);
  });

  it('a failed restore settles signed out', async () => {
    stubApi(api, {
      authMe: () => {
        throw new ApiError('Authentication required', 401);
      },
    });

    const { result } = renderHook(() => useRoutes(), { wrapper });

    await waitFor(() => expect(result.current.isSessionReady).toBe(true));

    expect(result.current.isAuthenticated).toBe(false);
  });
});

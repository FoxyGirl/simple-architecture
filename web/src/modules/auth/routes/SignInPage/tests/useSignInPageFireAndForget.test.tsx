import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { configureAnalytics, resetAnalytics } from '~/libs/analytics';
import { requestJson } from '~/libs/api';

import { store } from '~/store';
import { clearSession, selectSessionEmail } from '~/store/session';

import { stubApi } from '~/test/api-mock';
import { useSignInPage } from '../logic/useSignInPage';
import { change, navigate, resetRouter, submit } from './signInHarness';

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    useNavigate: () => navigate,
    useLocation: () => ({ state: null }),
  };
});
vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();
  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

// The real analytics domain runs against a transport that always fails:
// signing in must complete, navigate and stay free of errors anyway.
describe('useSignInPage with a failing analytics transport', () => {
  beforeEach(() => {
    api.mockReset();
    resetRouter();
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

  it('a successful sign-in navigates and keeps the page clean', async () => {
    stubApi(api, { login: (email) => ({ email }) });
    const { result } = renderHook(() => useSignInPage());

    act(() => result.current.onEmailChange(change('ada@example.com')));
    await act(async () => {
      await result.current.onSubmit(submit());
    });

    expect(selectSessionEmail(store.getState())).toBe('ada@example.com');
    expect(result.current.errorMessage).toBeNull();
    expect(navigate).toHaveBeenCalled();
  });
});

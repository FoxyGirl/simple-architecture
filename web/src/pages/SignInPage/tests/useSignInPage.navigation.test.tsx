import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '~/api/errors';
import { requestJson } from '~/api/request';
import { stubApi } from '~/test/api-mock';

import { useSignInPage } from '../logic/useSignInPage';
import {
  change,
  navigate,
  resetRouter,
  routerLocation,
  setLocationState,
  submit,
} from './signInHarness';

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    useNavigate: () => navigate,
    useLocation: () => routerLocation,
  };
});

vi.mock('~/api/request', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/api/request')>();
  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);
const renderPage = () => renderHook(() => useSignInPage());

type Presenter = ReturnType<typeof useSignInPage>;

const submitEmail = async (result: { current: Presenter }, email: string) => {
  act(() => result.current.onEmailChange(change(email)));
  await act(async () => {
    await result.current.onSubmit(submit());
  });
};

describe('useSignInPage navigation', () => {
  beforeEach(() => {
    api.mockReset();
    resetRouter();
  });

  afterEach(cleanup);

  it('navigates to the bare Home on a successful sign-in', async () => {
    stubApi(api, { login: () => ({ email: 'ada@example.com' }) });
    const { result } = renderPage();

    await submitEmail(result, 'ada@example.com');

    expect(navigate).toHaveBeenCalledWith('/', { replace: true });
  });

  it('returns to the route the guard redirected the visitor from', async () => {
    setLocationState({ from: '/admin-panel' });
    stubApi(api, { login: () => ({ email: 'ada@example.com' }) });
    const { result } = renderPage();

    await submitEmail(result, 'ada@example.com');

    expect(navigate).toHaveBeenCalledWith('/admin-panel', { replace: true });
  });

  it('ignores a return path that would leave the app', async () => {
    setLocationState({ from: 'https://example.com' });
    stubApi(api, { login: () => ({ email: 'ada@example.com' }) });
    const { result } = renderPage();

    await submitEmail(result, 'ada@example.com');

    expect(navigate).toHaveBeenCalledWith('/', { replace: true });
  });

  it('stays put through an invalid submit and a rejected login', async () => {
    stubApi(api, {
      login: () => {
        throw new ApiError('Rejected', 400);
      },
    });
    const { result } = renderPage();

    await act(async () => {
      await result.current.onSubmit(submit());
    });
    expect(result.current.errorMessage).toBe('Enter a valid email address.');
    expect(api).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();

    await submitEmail(result, 'ada@example.com');
    expect(result.current.errorMessage).toBe('Rejected');
    expect(navigate).not.toHaveBeenCalled();

    stubApi(api, { login: () => ({ email: 'ada@example.com' }) });
    await act(async () => {
      await result.current.onSubmit(submit());
    });
    expect(navigate).toHaveBeenCalledWith('/', { replace: true });
  });
});

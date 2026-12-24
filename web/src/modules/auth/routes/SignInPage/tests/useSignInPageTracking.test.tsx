import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as analytics from '~/libs/analytics';
import { ApiError, requestJson } from '~/libs/api';

import { clearTrackers, expectNoTracking } from '~/test/analytics-mock';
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

vi.mock('~/libs/analytics', async (importOriginal) =>
  (await import('~/test/analytics-mock')).analyticsSpiesFactory(importOriginal),
);

const api = vi.mocked(requestJson);
const trackSignIn = vi.mocked(analytics.trackSignIn);
const trackSignInError = vi.mocked(analytics.trackSignInError);

const renderPage = () => renderHook(() => useSignInPage());

const typeAndSubmit = async (
  result: { current: ReturnType<typeof useSignInPage> },
  email: string,
) => {
  act(() => result.current.onEmailChange(change(email)));
  await act(async () => {
    await result.current.onSubmit(submit());
  });
};

describe('sign-in tracking', () => {
  beforeEach(() => {
    api.mockReset();
    resetRouter();
    clearTrackers(analytics);
  });

  afterEach(cleanup);

  it('records sign_in with the email after a successful login', async () => {
    stubApi(api, { login: (email) => ({ email }) });
    const { result } = renderPage();

    await typeAndSubmit(result, 'ada@example.com');

    expect(trackSignIn).toHaveBeenCalledTimes(1);
    expect(trackSignIn).toHaveBeenCalledWith('ada@example.com');
    expect(trackSignInError).not.toHaveBeenCalled();
    expect(navigate).toHaveBeenCalled();
  });

  it('records sign_in_error with the backend message, never a password', async () => {
    stubApi(api, {
      login: () => {
        throw new ApiError('Request body must carry a valid "email"', 400);
      },
    });
    const { result } = renderPage();

    await typeAndSubmit(result, 'ada@example.com');

    expect(trackSignInError).toHaveBeenCalledTimes(1);
    expect(trackSignInError).toHaveBeenCalledWith(
      'Request body must carry a valid "email"',
    );
    expect(trackSignIn).not.toHaveBeenCalled();
  });

  it('the email field input itself emits nothing', () => {
    const { result } = renderPage();

    act(() => result.current.onEmailChange(change('ada@example.com')));

    expectNoTracking(analytics);
  });

  it('a locally invalid submit emits nothing', async () => {
    const { result } = renderPage();

    await typeAndSubmit(result, 'not-an-email');

    expectNoTracking(analytics);
    expect(api).not.toHaveBeenCalled();
  });
});

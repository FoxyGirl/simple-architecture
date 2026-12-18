import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/api';
import { useFeatureFlag } from '~/libs/featureFlags';

import { store } from '~/store';
import {
  selectAnalyticsFunnel,
  selectAnalyticsFunnelStatus,
  setAnalyticsFunnelStatus,
} from '~/store/analytics';

import { FUNNEL_OK, stubFunnelApi } from '../logic/tasks/tests/helpers';

import { HOME_PATH, STATUS } from '~/constants';

import { apiCalls } from '~/test/api-mock';
import { useAnalyticsTicketsPage } from '../logic/useAnalyticsTicketsPage';

const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }));

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return { ...actual, useNavigate: () => navigate };
});

vi.mock('~/libs/featureFlags', () => ({
  useFeatureFlag: vi.fn(() => true),
}));

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();
  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);
const canBuyTicket = vi.mocked(useFeatureFlag);

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

describe('useAnalyticsTicketsPage', () => {
  beforeEach(() => {
    api.mockReset();
    navigate.mockReset();
    canBuyTicket.mockReturnValue(true);
    store.dispatch(setAnalyticsFunnelStatus(STATUS.IDLE));
  });

  afterEach(cleanup);

  it('loads the funnel once on mount', async () => {
    stubFunnelApi(api, () => FUNNEL_OK);

    const { result, rerender } = renderHook(() => useAnalyticsTicketsPage(), {
      wrapper,
    });

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    rerender();

    expect(apiCalls(api)).toHaveLength(1);
    expect(selectAnalyticsFunnel(store.getState())).toEqual(FUNNEL_OK);
    expect(selectAnalyticsFunnelStatus(store.getState())).toBe(STATUS.SUCCESS);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('exposes the backend message on failure', async () => {
    stubFunnelApi(api, () => {
      throw new Error('funnel offline');
    });

    const { result } = renderHook(() => useAnalyticsTicketsPage(), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.funnelErrorMessage).toBe('funnel offline');
    expect(selectAnalyticsFunnelStatus(store.getState())).toBe(STATUS.ERROR);
  });

  it('redirects to Home while the buy-ticket flag is off', async () => {
    canBuyTicket.mockReturnValue(false);
    stubFunnelApi(api, () => FUNNEL_OK);

    renderHook(() => useAnalyticsTicketsPage(), { wrapper });

    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith(HOME_PATH, { replace: true }),
    );
    await waitFor(() =>
      expect(selectAnalyticsFunnelStatus(store.getState())).toBe(
        STATUS.SUCCESS,
      ),
    );
  });
});

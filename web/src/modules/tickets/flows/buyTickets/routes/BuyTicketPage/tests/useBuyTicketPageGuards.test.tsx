import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useFeatureFlag } from '~/libs/featureFlags';

import { store } from '~/store';
import { beginTicketPurchase } from '~/store/ticketPurchase';

import {
  navigate,
  resetFlowRouter,
  resetPurchaseStore,
  routerLocation,
  setPathname,
  show,
} from '../../../tests/flowHarness';
import { useBuyTicketPage } from '../logic/useBuyTicketPage';

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();

  return {
    ...actual,
    useNavigate: () => navigate,
    useLocation: () => routerLocation,
  };
});

vi.mock('~/libs/featureFlags', () => ({
  useFeatureFlag: vi.fn(() => true),
}));

const canBuyTicket = vi.mocked(useFeatureFlag);

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

const renderPage = () => renderHook(() => useBuyTicketPage(), { wrapper });

describe('useBuyTicketPage guards', () => {
  beforeEach(() => {
    canBuyTicket.mockReturnValue(true);
    resetFlowRouter();
    resetPurchaseStore();
  });

  afterEach(cleanup);

  it('redirects home when the draft has no show', async () => {
    setPathname('/buy-ticket/11/hall');

    const { result } = renderPage();

    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith('/', { replace: true }),
    );
    expect(result.current.isDraftMissing).toBe(true);
  });

  it('redirects home when the buy-ticket flag is off', async () => {
    canBuyTicket.mockReturnValue(false);
    setPathname('/buy-ticket/11/hall');
    store.dispatch(beginTicketPurchase(show(11)));

    const { result } = renderPage();

    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith('/', { replace: true }),
    );
    expect(result.current.isDraftMissing).toBe(false);
  });
});

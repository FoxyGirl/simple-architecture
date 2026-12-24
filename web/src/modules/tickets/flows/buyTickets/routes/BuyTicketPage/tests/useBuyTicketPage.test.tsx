import { act, cleanup, renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useFeatureFlag } from '~/libs/featureFlags';

import { store } from '~/store';
import { beginTicketPurchase, setCinemas } from '~/store/ticketPurchase';

import { selectPurchaseHall } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseHall';
import { selectPurchaseShowtime } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseShowtime';
import { togglePurchaseSeat } from '~/modules/tickets/flows/buyTickets/tasks/togglePurchaseSeat';

import {
  cinema,
  navigate,
  resetPurchaseStore,
  resetFlowRouter,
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

describe('useBuyTicketPage', () => {
  beforeEach(() => {
    canBuyTicket.mockReturnValue(true);
    resetFlowRouter();
    resetPurchaseStore();
  });

  afterEach(cleanup);

  it('prepares the hall-step header from the draft show', () => {
    setPathname('/buy-ticket/11/hall');
    store.dispatch(beginTicketPurchase(show(11)));

    const { result } = renderPage();

    expect(result.current.isDraftMissing).toBe(false);
    expect(result.current.overline).toBe('BUY TICKET · STEP 1 OF 4');
    expect(result.current.title).toBe('Choose a hall');
    expect(result.current.subhead).toContain('Show 11');
    expect(result.current.backPath).toBeNull();
    expect(result.current.nextPath).toBe('/buy-ticket/11/showtime');
    expect(result.current.canGoNext).toBe(false);

    act(() => selectPurchaseHall('hall-1'));

    expect(result.current.canGoNext).toBe(true);
  });

  it('names the selected hall on the showtime step', () => {
    setPathname('/buy-ticket/11/showtime');
    store.dispatch(setCinemas([cinema('hall-1', 'Hall 1 · Nova')]));
    store.dispatch(beginTicketPurchase(show(11)));
    selectPurchaseHall('hall-1');

    const { result } = renderPage();

    expect(result.current.title).toBe('Pick a showtime');
    expect(result.current.subhead).toContain('Hall 1 · Nova');
    expect(result.current.backPath).toBe('/buy-ticket/11/hall');
    expect(result.current.nextPath).toBe('/buy-ticket/11/seat');
    expect(result.current.canGoNext).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('navigates Back and Next and stops at the summary', () => {
    setPathname('/buy-ticket/11/seat');
    store.dispatch(beginTicketPurchase(show(11)));
    selectPurchaseHall('hall-1');
    selectPurchaseShowtime('hall-1-st-2');
    togglePurchaseSeat({ row: 'C', number: 7 });
    togglePurchaseSeat({ row: 'C', number: 8 });

    const { result, rerender } = renderPage();

    expect(result.current.canGoNext).toBe(true);
    expect(result.current.backPath).toBe('/buy-ticket/11/showtime');
    expect(result.current.nextPath).toBe('/buy-ticket/11/summary');
    expect(result.current.subhead).toContain('2 seats selected');

    act(() => result.current.onBack());
    act(() => result.current.onNext());

    expect(navigate).toHaveBeenCalledWith('/buy-ticket/11/showtime');
    expect(navigate).toHaveBeenCalledWith('/buy-ticket/11/summary');

    setPathname('/buy-ticket/11/summary');
    rerender();

    expect(result.current.nextPath).toBeNull();
  });
});

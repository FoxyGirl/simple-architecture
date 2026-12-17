import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { store } from '~/store';
import { setCinemas } from '~/store/ticketPurchase';
import { selectPurchaseHall } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseHall';
import { startTicketPurchase } from '~/tasks/startTicketPurchase';

import { useBuyTicketPage } from '../logic/useBuyTicketPage';

import {
  cinema,
  navigate,
  resetPurchaseStore,
  resetFlowRouter,
  routerLocation,
  setPathname,
  show,
} from '../../../tests/flowHarness';

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();

  return {
    ...actual,
    useNavigate: () => navigate,
    useLocation: () => routerLocation,
  };
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

const renderPage = () => renderHook(() => useBuyTicketPage(), { wrapper });

describe('useBuyTicketPage', () => {
  beforeEach(() => {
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

  it('prepares the hall-step header from the draft show', () => {
    setPathname('/buy-ticket/11/hall');
    startTicketPurchase(show(11));

    const { result } = renderPage();

    expect(result.current.isDraftMissing).toBe(false);
    expect(result.current.overline).toBe('BUY TICKET · STEP 1 OF 4');
    expect(result.current.title).toBe('Choose a hall');
    expect(result.current.subhead).toContain('Show 11');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('names the selected hall on the showtime step', () => {
    setPathname('/buy-ticket/11/showtime');
    store.dispatch(setCinemas([cinema('hall-1', 'Hall 1 · Nova')]));
    startTicketPurchase(show(11));
    selectPurchaseHall('hall-1');

    const { result } = renderPage();

    expect(result.current.title).toBe('Pick a showtime');
    expect(result.current.subhead).toContain('Hall 1 · Nova');
    expect(navigate).not.toHaveBeenCalled();
  });
});

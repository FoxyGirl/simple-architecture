import { act, renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { trackTicketFlowStart } from '~/libs/analytics';

import { store } from '~/store';
import { clearSession, setSession } from '~/store/session';
import {
  clearTicketPurchase,
  selectPurchaseShow,
} from '~/store/ticketPurchase';

import type { Show } from '~/types/show';

import { useBuyTicketButton } from '../logic/useBuyTicketButton';
import { navigate, resetBuyTicketRouter } from './buyTicketHarness';

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();

  return { ...actual, useNavigate: () => navigate };
});

vi.mock('~/libs/analytics', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/analytics')>();

  return { ...actual, trackTicketFlowStart: vi.fn() };
});

const trackFlowStart = vi.mocked(trackTicketFlowStart);

const show = (id: number): Show =>
  ({ id, name: `Show ${id}`, genres: ['Drama'] }) as Show;

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

const renderBuyTicket = (selected: Show) =>
  renderHook(() => useBuyTicketButton({ show: selected }), { wrapper });

describe('useBuyTicketButton', () => {
  beforeEach(() => {
    resetBuyTicketRouter();
    store.dispatch(clearSession());
    store.dispatch(clearTicketPurchase());
    trackFlowStart.mockClear();
  });

  it('starts the draft and opens the hall step when signed in', () => {
    store.dispatch(setSession({ email: 'ada@example.com' }));

    const { result } = renderBuyTicket(show(11));
    act(() => result.current.onBuyTicket());

    expect(selectPurchaseShow(store.getState())).toEqual(show(11));
    expect(navigate).toHaveBeenCalledWith('/buy-ticket/11/hall');
    expect(trackFlowStart).toHaveBeenCalledWith(show(11), false);
  });

  it('starts the draft and books the wizard return path through sign-in', () => {
    const { result } = renderBuyTicket(show(11));
    act(() => result.current.onBuyTicket());

    expect(selectPurchaseShow(store.getState())).toEqual(show(11));
    expect(navigate).toHaveBeenCalledWith('/login', {
      state: { from: '/buy-ticket/11/hall' },
    });
    expect(trackFlowStart).toHaveBeenCalledWith(show(11), true);
  });
});

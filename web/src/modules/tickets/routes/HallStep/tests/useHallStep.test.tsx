import { act, cleanup, renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { store } from '~/store';
import { selectPurchaseHallId, setCinemas } from '~/store/ticketPurchase';
import { startTicketPurchase } from '~/tasks/startTicketPurchase';

import { useHallStep } from '../logic/useHallStep';

import {
  cinema,
  navigate,
  resetPurchaseStore,
  resetWizardRouter,
  show,
} from '../../../tests/wizardHarness';

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();

  return { ...actual, useNavigate: () => navigate };
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

const renderStep = () => renderHook(() => useHallStep(), { wrapper });

describe('useHallStep', () => {
  beforeEach(() => {
    resetWizardRouter();
    resetPurchaseStore();
  });

  afterEach(cleanup);

  it('prepares the cached hall cards without a request', () => {
    store.dispatch(
      setCinemas([
        cinema('hall-1', 'Hall 1 · Nova'),
        cinema('hall-2', 'Hall 2 · Orion'),
      ]),
    );
    startTicketPurchase(show(11));

    const { result } = renderStep();

    expect(result.current.isLoading).toBe(false);
    expect(result.current.hallCards).toEqual([
      {
        id: 'hall-1',
        name: 'Hall 1 · Nova',
        meta: '6 rows · 60 seats',
        features: ['Dolby Atmos'],
        isSelected: false,
      },
      {
        id: 'hall-2',
        name: 'Hall 2 · Orion',
        meta: '6 rows · 60 seats',
        features: ['Dolby Atmos'],
        isSelected: false,
      },
    ]);
  });

  it('stores the hall and advances to the showtime step', () => {
    store.dispatch(setCinemas([cinema('hall-1', 'Hall 1 · Nova')]));
    startTicketPurchase(show(11));

    const { result } = renderStep();

    act(() => result.current.onSelectHall('hall-1'));

    expect(selectPurchaseHallId(store.getState())).toBe('hall-1');
    expect(navigate).toHaveBeenCalledWith('/buy-ticket/11/showtime');
  });
});

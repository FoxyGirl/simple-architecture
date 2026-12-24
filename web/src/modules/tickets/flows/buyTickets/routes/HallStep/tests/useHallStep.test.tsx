import { act, cleanup, renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { trackTicketHallSelect } from '~/libs/analytics';

import { store } from '~/store';
import {
  beginTicketPurchase,
  selectPurchaseHallId,
  setCinemas,
} from '~/store/ticketPurchase';

import {
  cinema,
  navigate,
  resetPurchaseStore,
  resetFlowRouter,
  show,
} from '../../../tests/flowHarness';
import { useHallStep } from '../logic/useHallStep';

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();

  return { ...actual, useNavigate: () => navigate };
});

vi.mock('~/libs/analytics', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/analytics')>();

  return { ...actual, trackTicketHallSelect: vi.fn() };
});

const trackHallSelect = vi.mocked(trackTicketHallSelect);

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

const renderStep = () => renderHook(() => useHallStep(), { wrapper });

describe('useHallStep', () => {
  beforeEach(() => {
    resetFlowRouter();
    resetPurchaseStore();
    trackHallSelect.mockClear();
  });

  afterEach(cleanup);

  it('prepares the cached hall cards without a request', () => {
    store.dispatch(
      setCinemas([
        cinema('hall-1', 'Hall 1 · Nova'),
        cinema('hall-2', 'Hall 2 · Orion'),
      ]),
    );
    store.dispatch(beginTicketPurchase(show(11)));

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

  it('stores the hall without leaving the step', () => {
    store.dispatch(setCinemas([cinema('hall-1', 'Hall 1 · Nova')]));
    store.dispatch(beginTicketPurchase(show(11)));

    const { result } = renderStep();

    act(() => result.current.onSelectHall('hall-1'));

    expect(selectPurchaseHallId(store.getState())).toBe('hall-1');
    expect(trackHallSelect).toHaveBeenCalledWith({
      show: show(11),
      hallId: 'hall-1',
      hallName: 'Hall 1 · Nova',
    });
    expect(navigate).not.toHaveBeenCalled();
  });

  it('records the hall but tracks nothing without a show in the draft', () => {
    store.dispatch(setCinemas([cinema('hall-1', 'Hall 1 · Nova')]));

    const { result } = renderStep();

    act(() => result.current.onSelectHall('hall-1'));

    expect(selectPurchaseHallId(store.getState())).toBe('hall-1');
    expect(trackHallSelect).not.toHaveBeenCalled();
  });
});

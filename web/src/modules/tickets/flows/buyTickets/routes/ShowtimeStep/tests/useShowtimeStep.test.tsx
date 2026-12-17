import { act, cleanup, renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { store } from '~/store';
import { selectPurchaseShowtimeId, setCinemas } from '~/store/ticketPurchase';
import { selectPurchaseHall } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseHall';
import { startTicketPurchase } from '~/tasks/startTicketPurchase';

import { useShowtimeStep } from '../logic/useShowtimeStep';

import {
  cinema,
  navigate,
  resetPurchaseStore,
  resetFlowRouter,
  show,
} from '../../../tests/flowHarness';

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();

  return { ...actual, useNavigate: () => navigate };
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

const renderStep = () => renderHook(() => useShowtimeStep(), { wrapper });

describe('useShowtimeStep', () => {
  beforeEach(() => {
    resetFlowRouter();
    resetPurchaseStore();
  });

  afterEach(cleanup);

  it('reports the empty state without a hall and does not redirect', () => {
    store.dispatch(setCinemas([cinema('hall-1', 'Hall 1 · Nova')]));
    startTicketPurchase(show(11));

    const { result } = renderStep();

    expect(result.current.isEmpty).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('lists only the selected hall showtimes and stores the showtime', () => {
    store.dispatch(
      setCinemas([
        cinema('hall-1', 'Hall 1 · Nova'),
        cinema('hall-2', 'Hall 2 · Orion'),
      ]),
    );
    startTicketPurchase(show(11));
    selectPurchaseHall('hall-1');

    const { result } = renderStep();

    expect(result.current.showtimeCards.map(({ id }) => id)).toEqual([
      'hall-1-st-1',
      'hall-1-st-2',
    ]);
    expect(result.current.isEmpty).toBe(false);
    expect(navigate).not.toHaveBeenCalled();

    act(() => result.current.onSelectShowtime('hall-1-st-2'));

    expect(selectPurchaseShowtimeId(store.getState())).toBe('hall-1-st-2');
    expect(navigate).not.toHaveBeenCalled();
  });
});

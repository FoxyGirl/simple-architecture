import { act, cleanup, renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { trackTicketShowtimeSelect } from '~/libs/analytics';

import { store } from '~/store';
import {
  beginTicketPurchase,
  selectPurchaseShowtimeId,
  setCinemas,
} from '~/store/ticketPurchase';

import { selectPurchaseHall } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseHall';

import {
  cinema,
  navigate,
  resetPurchaseStore,
  resetFlowRouter,
  show,
} from '../../../tests/flowHarness';
import { useShowtimeStep } from '../logic/useShowtimeStep';

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();

  return { ...actual, useNavigate: () => navigate };
});

vi.mock('~/libs/analytics', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/analytics')>();

  return { ...actual, trackTicketShowtimeSelect: vi.fn() };
});

const trackShowtimeSelect = vi.mocked(trackTicketShowtimeSelect);

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

const renderStep = () => renderHook(() => useShowtimeStep(), { wrapper });

describe('useShowtimeStep', () => {
  beforeEach(() => {
    resetFlowRouter();
    resetPurchaseStore();
    trackShowtimeSelect.mockClear();
  });

  afterEach(cleanup);

  it('reports the empty state without a hall and does not redirect', () => {
    store.dispatch(setCinemas([cinema('hall-1', 'Hall 1 · Nova')]));
    store.dispatch(beginTicketPurchase(show(11)));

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
    store.dispatch(beginTicketPurchase(show(11)));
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
    expect(trackShowtimeSelect).toHaveBeenCalledWith({
      show: show(11),
      hallName: 'Hall 1 · Nova',
      showtimeId: 'hall-1-st-2',
      showtimeLabel: 'Sat, Dec 19 · 18:30',
    });
    expect(navigate).not.toHaveBeenCalled();
  });

  it('records the showtime but tracks nothing without a draft show', () => {
    store.dispatch(setCinemas([cinema('hall-1', 'Hall 1 · Nova')]));
    selectPurchaseHall('hall-1');

    const { result } = renderStep();

    act(() => result.current.onSelectShowtime('hall-1-st-2'));

    expect(selectPurchaseShowtimeId(store.getState())).toBe('hall-1-st-2');
    expect(trackShowtimeSelect).not.toHaveBeenCalled();
  });
});

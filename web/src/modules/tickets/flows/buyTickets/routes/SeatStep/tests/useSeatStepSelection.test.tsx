import { act, cleanup, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { store } from '~/store';
import {
  selectPurchaseSeats,
  setCinemas,
  setSeatMap,
} from '~/store/ticketPurchase';
import { selectPurchaseHall } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseHall';
import { startTicketPurchase } from '~/tasks/startTicketPurchase';

import {
  cinema,
  navigate,
  resetPurchaseStore,
  resetFlowRouter,
  show,
} from '../../../tests/flowHarness';

import { prepareDraft, renderStep, seats } from './seatStepHarness';

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();

  return { ...actual, useNavigate: () => navigate };
});

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();

  return { ...actual, requestJson: vi.fn() };
});

describe('useSeatStep selection', () => {
  beforeEach(() => {
    resetFlowRouter();
    resetPurchaseStore();
  });

  afterEach(cleanup);

  it('toggles seats in selection order without leaving the step', () => {
    store.dispatch(setSeatMap({ hallId: 'hall-1', seats: seats() }));
    prepareDraft();

    const { result } = renderStep();

    act(() => result.current.onSelectSeat({ row: 'C', number: 5 }));
    act(() => result.current.onSelectSeat({ row: 'A', number: 1 }));

    expect(selectPurchaseSeats(store.getState())).toEqual([
      { row: 'C', number: 5 },
      { row: 'A', number: 1 },
    ]);
    expect(result.current.selectionLabel).toBe('2 seats selected');
    expect(
      result.current.seatRows
        .flatMap((row) => row.seats.filter((seat) => seat.isSelected))
        .map((seat) => seat.id),
    ).toEqual(['A1', 'C5']);

    act(() => result.current.onSelectSeat({ row: 'C', number: 5 }));

    expect(selectPurchaseSeats(store.getState())).toEqual([
      { row: 'A', number: 1 },
    ]);
    expect(result.current.selectionLabel).toBe('1 seat selected');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('ignores an occupied seat', () => {
    store.dispatch(setSeatMap({ hallId: 'hall-1', seats: seats() }));
    prepareDraft();

    const { result } = renderStep();

    act(() => result.current.onSelectSeat({ row: 'A', number: 2 }));

    expect(selectPurchaseSeats(store.getState())).toEqual([]);
    expect(result.current.selectionLabel).toBe('0 seats selected');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('redirects to the earliest incomplete step', async () => {
    startTicketPurchase(show(11));

    const first = renderStep();

    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith('/buy-ticket/11/hall', {
        replace: true,
      }),
    );
    first.unmount();
    navigate.mockClear();

    store.dispatch(setCinemas([cinema('hall-1', 'Hall 1 · Nova')]));
    selectPurchaseHall('hall-1');
    renderStep();

    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith('/buy-ticket/11/showtime', {
        replace: true,
      }),
    );
  });
});

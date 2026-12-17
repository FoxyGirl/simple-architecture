import { act, cleanup, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { store } from '~/store';
import {
  selectPurchaseSeat,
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

  it('stores an available seat and advances to the summary', () => {
    store.dispatch(setSeatMap({ hallId: 'hall-1', seats: seats() }));
    prepareDraft();

    const { result } = renderStep();

    act(() => result.current.onSelectSeat({ row: 'C', number: 5 }));

    expect(selectPurchaseSeat(store.getState())).toEqual({
      row: 'C',
      number: 5,
    });
    expect(navigate).toHaveBeenCalledWith('/buy-ticket/11/summary');
  });

  it('ignores an occupied seat', () => {
    store.dispatch(setSeatMap({ hallId: 'hall-1', seats: seats() }));
    prepareDraft();

    const { result } = renderStep();

    act(() => result.current.onSelectSeat({ row: 'A', number: 2 }));

    expect(selectPurchaseSeat(store.getState())).toBeNull();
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

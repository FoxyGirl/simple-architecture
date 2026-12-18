import { act, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { trackTicketSeatSelect } from '~/libs/analytics';

import { store } from '~/store';
import {
  beginTicketPurchase,
  selectPurchaseSeats,
  setSeatMap,
} from '~/store/ticketPurchase';

import {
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

vi.mock('~/libs/analytics', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/analytics')>();

  return { ...actual, trackTicketSeatSelect: vi.fn() };
});

const trackSeatSelect = vi.mocked(trackTicketSeatSelect);

describe('useSeatStep selection', () => {
  beforeEach(() => {
    resetFlowRouter();
    resetPurchaseStore();
    trackSeatSelect.mockClear();
  });

  afterEach(cleanup);

  it('toggles seats in selection order without leaving the step', () => {
    store.dispatch(setSeatMap({ hallId: 'hall-1', seats: seats() }));
    prepareDraft();

    const { result } = renderStep();

    expect(result.current.isEmpty).toBe(false);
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
    expect(trackSeatSelect).toHaveBeenNthCalledWith(
      1,
      { row: 'C', number: 5 },
      true,
      1,
    );
    expect(trackSeatSelect).toHaveBeenNthCalledWith(
      2,
      { row: 'A', number: 1 },
      true,
      2,
    );
    expect(trackSeatSelect).toHaveBeenNthCalledWith(
      3,
      { row: 'C', number: 5 },
      false,
      1,
    );
    expect(navigate).not.toHaveBeenCalled();
  });

  it('ignores an occupied seat', () => {
    store.dispatch(setSeatMap({ hallId: 'hall-1', seats: seats() }));
    prepareDraft();

    const { result } = renderStep();

    act(() => result.current.onSelectSeat({ row: 'A', number: 2 }));

    expect(selectPurchaseSeats(store.getState())).toEqual([]);
    expect(result.current.selectionLabel).toBe('0 seats selected');
    expect(trackSeatSelect).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('reports the empty state without a hall or showtime', () => {
    store.dispatch(beginTicketPurchase(show(11)));

    const { result } = renderStep();

    expect(result.current.isEmpty).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
  });
});

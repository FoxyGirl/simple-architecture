import { act, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as analytics from '~/libs/analytics';

import { store } from '~/store';
import { selectPurchaseSeats, setSeatMap } from '~/store/ticketPurchase';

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

vi.mock('~/libs/analytics', async (importOriginal) =>
  (await import('~/test/analytics-mock')).analyticsSpiesFactory(importOriginal),
);

const trackSeatSelect = vi.mocked(analytics.trackTicketSeatSelect);

// The funnel data of the seat step: every toggle carries the draft's show
// identity, and a draft without a show records the seat but tracks nothing.
describe('useSeatStep tracking', () => {
  beforeEach(() => {
    resetFlowRouter();
    resetPurchaseStore();
    trackSeatSelect.mockClear();
  });

  afterEach(cleanup);

  it('tracks every toggle with the draft show identity', () => {
    store.dispatch(setSeatMap({ hallId: 'hall-1', seats: seats() }));
    prepareDraft();

    const { result } = renderStep();

    act(() => result.current.onSelectSeat({ row: 'C', number: 5 }));
    act(() => result.current.onSelectSeat({ row: 'A', number: 1 }));
    act(() => result.current.onSelectSeat({ row: 'C', number: 5 }));

    expect(trackSeatSelect).toHaveBeenNthCalledWith(1, {
      show: show(11),
      seat: { row: 'C', number: 5 },
      selected: true,
      seatCount: 1,
    });
    expect(trackSeatSelect).toHaveBeenNthCalledWith(2, {
      show: show(11),
      seat: { row: 'A', number: 1 },
      selected: true,
      seatCount: 2,
    });
    expect(trackSeatSelect).toHaveBeenNthCalledWith(3, {
      show: show(11),
      seat: { row: 'C', number: 5 },
      selected: false,
      seatCount: 1,
    });
  });

  it('tracks nothing for an occupied seat', () => {
    store.dispatch(setSeatMap({ hallId: 'hall-1', seats: seats() }));
    prepareDraft();

    const { result } = renderStep();

    act(() => result.current.onSelectSeat({ row: 'A', number: 2 }));

    expect(trackSeatSelect).not.toHaveBeenCalled();
  });

  it('records the seat but tracks nothing without a draft show', () => {
    store.dispatch(setSeatMap({ hallId: 'hall-1', seats: seats() }));
    prepareDraft({ withShow: false });

    const { result } = renderStep();

    act(() => result.current.onSelectSeat({ row: 'C', number: 5 }));

    expect(selectPurchaseSeats(store.getState())).toEqual([
      { row: 'C', number: 5 },
    ]);
    expect(trackSeatSelect).not.toHaveBeenCalled();
  });
});

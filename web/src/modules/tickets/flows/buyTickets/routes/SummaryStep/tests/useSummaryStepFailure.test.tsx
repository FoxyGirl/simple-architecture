import { act, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  trackTicketPurchaseError,
  trackTicketPurchased,
} from '~/libs/analytics';
import { ApiError, requestJson } from '~/libs/api';

import { store } from '~/store';
import {
  selectPurchaseSeats,
  selectPurchaseShow,
} from '~/store/ticketPurchase';

import { notify } from '~/features/notification';
import { stubTicketsApi } from '~/test/tickets-api-mock';
import {
  navigate,
  resetPurchaseStore,
  resetFlowRouter,
  show,
} from '../../../tests/flowHarness';
import { prepareDraft, renderStep } from './summaryHarness';

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();

  return { ...actual, useNavigate: () => navigate };
});

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();

  return { ...actual, requestJson: vi.fn() };
});

vi.mock('~/features/notification', () => ({
  notify: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
}));

vi.mock('~/libs/analytics', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/analytics')>();

  return {
    ...actual,
    trackTicketPurchaseError: vi.fn(),
    trackTicketPurchased: vi.fn(),
  };
});

const api = vi.mocked(requestJson);
const trackError = vi.mocked(trackTicketPurchaseError);
const trackPurchase = vi.mocked(trackTicketPurchased);

describe('useSummaryStep failure and guard', () => {
  beforeEach(() => {
    resetFlowRouter();
    resetPurchaseStore();
    api.mockReset();
    vi.mocked(notify.error).mockClear();
    trackError.mockClear();
    trackPurchase.mockClear();
  });

  afterEach(cleanup);

  it('exposes the backend message and keeps the draft on failure', async () => {
    stubTicketsApi(api, {
      createTicket: () => {
        throw new ApiError('Seats are gone', 400);
      },
    });
    prepareDraft();

    const { result } = renderStep();

    await act(async () => {
      await result.current.onConfirm();
    });

    expect(result.current.errorMessage).toBe('Seats are gone');
    expect(result.current.isSubmitting).toBe(false);
    expect(notify.error).toHaveBeenCalledWith('Seats are gone');
    expect(trackError).toHaveBeenCalledWith('Seats are gone', show(11), 1);
    expect(trackPurchase).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
    expect(selectPurchaseShow(store.getState())).not.toBeNull();
    expect(selectPurchaseSeats(store.getState())).toEqual([
      { row: 'C', number: 7 },
    ]);
  });

  it('shows the empty state for an incomplete draft without redirecting', () => {
    prepareDraft({ withSeat: false });

    const { result } = renderStep();

    expect(result.current.hasSummary).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });
});

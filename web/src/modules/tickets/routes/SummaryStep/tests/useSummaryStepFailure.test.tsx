import { act, cleanup, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError, requestJson } from '~/libs/api';
import { notify } from '~/features/notification';
import { store } from '~/store';
import { selectPurchaseSeat, selectPurchaseShow } from '~/store/ticketPurchase';
import { stubTicketsApi } from '~/test/tickets-api-mock';

import {
  navigate,
  resetPurchaseStore,
  resetWizardRouter,
} from '../../../tests/wizardHarness';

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

  return { ...actual, trackTicketPurchased: vi.fn() };
});

const api = vi.mocked(requestJson);

describe('useSummaryStep failure and guard', () => {
  beforeEach(() => {
    resetWizardRouter();
    resetPurchaseStore();
    api.mockReset();
    vi.mocked(notify.error).mockClear();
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
    expect(navigate).not.toHaveBeenCalled();
    expect(selectPurchaseShow(store.getState())).not.toBeNull();
    expect(selectPurchaseSeat(store.getState())).toEqual({
      row: 'C',
      number: 7,
    });
  });

  it('sends a summary without a seat back to the seat step', async () => {
    prepareDraft({ withSeat: false });

    const { result } = renderStep();

    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith('/buy-ticket/11/seat', {
        replace: true,
      }),
    );
    expect(result.current.hasSummary).toBe(false);
  });
});

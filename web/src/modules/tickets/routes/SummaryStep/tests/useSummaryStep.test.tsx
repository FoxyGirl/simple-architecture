import { act, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/api';
import { trackTicketPurchased } from '~/libs/analytics';
import { notify } from '~/features/notification';
import { store } from '~/store';
import { selectPurchaseSeat, selectPurchaseShow } from '~/store/ticketPurchase';
import { clearTickets, selectMyTickets } from '~/store/tickets';
import { apiCalls } from '~/test/api-mock';
import { stubTicketsApi } from '~/test/tickets-api-mock';

import {
  navigate,
  resetPurchaseStore,
  resetWizardRouter,
  show,
} from '../../../tests/wizardHarness';
import { ticket } from '../../../tasks/tests/fixtures';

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
const trackPurchase = vi.mocked(trackTicketPurchased);

describe('useSummaryStep confirmation', () => {
  beforeEach(() => {
    resetWizardRouter();
    resetPurchaseStore();
    store.dispatch(clearTickets());
    api.mockReset();
    vi.mocked(notify.success).mockClear();
    trackPurchase.mockClear();
  });

  afterEach(cleanup);

  it('confirms the draft, stores the ticket and opens My Tickets', async () => {
    const created = ticket();
    stubTicketsApi(api, { createTicket: () => created });
    prepareDraft();

    const { result, unmount } = renderStep();

    expect(result.current.summaryRows.map(({ label }) => label)).toEqual([
      'Show',
      'Hall',
      'Showtime',
      'Seat',
    ]);
    expect(result.current.summaryRows[1]).toEqual({
      id: 'hall',
      label: 'Hall',
      value: 'Hall 1 · Nova',
    });

    await act(async () => {
      await result.current.onConfirm();
    });

    expect(apiCalls(api)).toEqual([
      expect.objectContaining({
        path: '/api/tickets',
        method: 'POST',
        body: {
          show: show(11),
          hallId: 'hall-1',
          showtimeId: 'hall-1-st-2',
          seat: { row: 'C', number: 7 },
        },
      }),
    ]);
    expect(trackPurchase).toHaveBeenCalledWith(created);
    expect(notify.success).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith('/tickets');
    expect(selectMyTickets(store.getState())).toEqual([created]);

    unmount();

    expect(selectPurchaseShow(store.getState())).toBeNull();
    expect(selectPurchaseSeat(store.getState())).toBeNull();
  });
});

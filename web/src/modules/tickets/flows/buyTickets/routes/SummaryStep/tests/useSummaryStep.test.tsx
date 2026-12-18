import { act, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { trackTicketPurchased } from '~/libs/analytics';
import { requestJson } from '~/libs/api';

import { store } from '~/store';
import {
  selectPurchaseSeats,
  selectPurchaseShow,
} from '~/store/ticketPurchase';
import { clearTickets, selectMyTickets } from '~/store/tickets';

import { ticket } from '../../../tasks/tests/fixtures';

import { notify } from '~/features/notification';
import { apiCalls } from '~/test/api-mock';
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

  return { ...actual, trackTicketPurchased: vi.fn() };
});

const api = vi.mocked(requestJson);
const trackPurchase = vi.mocked(trackTicketPurchased);

describe('useSummaryStep confirmation', () => {
  beforeEach(() => {
    resetFlowRouter();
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
    prepareDraft({
      seats: [
        { row: 'C', number: 7 },
        { row: 'C', number: 8 },
      ],
    });

    const { result, unmount } = renderStep();

    expect(result.current.summaryRows).toEqual([
      { id: 'show', label: 'Show', value: expect.any(String) },
      { id: 'hall', label: 'Hall', value: 'Hall 1 · Nova' },
      { id: 'showtime', label: 'Showtime', value: 'Sat, Dec 19 · 18:30' },
      {
        id: 'seats',
        label: 'Seats',
        value: 'Row C · Seat 7, Row C · Seat 8',
      },
      { id: 'tickets', label: 'Tickets', value: '2 tickets' },
    ]);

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
          seats: [
            { row: 'C', number: 7 },
            { row: 'C', number: 8 },
          ],
        },
      }),
    ]);
    expect(trackPurchase).toHaveBeenCalledWith(created);
    expect(notify.success).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith('/tickets');
    expect(selectMyTickets(store.getState())).toEqual([created]);

    unmount();

    expect(selectPurchaseShow(store.getState())).toBeNull();
    expect(selectPurchaseSeats(store.getState())).toEqual([]);
  });
});

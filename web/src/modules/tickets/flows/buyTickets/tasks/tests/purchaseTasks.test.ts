import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError, requestJson } from '~/libs/api';

import { store } from '~/store';
import { clearTickets, selectMyTickets } from '~/store/tickets';

import { STATUS } from '~/constants';

import { apiCalls } from '~/test/api-mock';
import { stubTicketsApi } from '~/test/tickets-api-mock';
import { purchaseTicket } from '../purchaseTicket';
import { show, ticket } from './fixtures';

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

const purchase = {
  show: show(11),
  hallId: 'hall-1',
  showtimeId: 'hall-1-st-2',
  seats: [{ row: 'C', number: 7 }],
};

describe('purchase tasks', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(clearTickets());
  });

  it('purchaseTicket POSTs the draft and stores the created ticket', async () => {
    const created = ticket();
    stubTicketsApi(api, { createTicket: () => created });

    const result = await purchaseTicket(purchase);

    expect(apiCalls(api)).toEqual([
      expect.objectContaining({
        path: '/api/tickets',
        method: 'POST',
        body: purchase,
      }),
    ]);
    expect(result).toEqual({ status: STATUS.SUCCESS, ticket: created });
    expect(selectMyTickets(store.getState())).toEqual([created]);
  });

  it('purchaseTicket reports the backend message and stores nothing', async () => {
    stubTicketsApi(api, {
      createTicket: () => {
        throw new ApiError('Authentication required', 401);
      },
    });

    const result = await purchaseTicket(purchase);

    expect(result).toEqual({
      status: STATUS.ERROR,
      message: 'Authentication required',
    });
    expect(selectMyTickets(store.getState())).toBeNull();
  });
});

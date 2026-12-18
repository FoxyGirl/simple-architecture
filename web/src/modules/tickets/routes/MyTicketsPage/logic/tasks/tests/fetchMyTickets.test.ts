import { beforeEach, describe, expect, it, vi } from 'vitest';

import { STATUS } from '~/constants';

import { requestJson } from '~/libs/api';
import { store } from '~/store';
import {
  clearTickets,
  selectMyTickets,
  selectMyTicketsError,
  selectMyTicketsHasLoaded,
} from '~/store/tickets';
import { apiCalls } from '~/test/api-mock';
import { stubTicketsApi } from '~/test/tickets-api-mock';

import { ticket } from '../../../tests/fixtures';

import { fetchMyTickets } from '../fetchMyTickets';

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

describe('fetchMyTickets', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(clearTickets());
  });

  it('stores the backend list verbatim', async () => {
    const list = [ticket('t-2'), ticket('t-1')];
    stubTicketsApi(api, { myTickets: () => ({ tickets: list }) });

    const result = await fetchMyTickets();

    expect(apiCalls(api)).toEqual([
      expect.objectContaining({ path: '/api/tickets', method: 'GET' }),
    ]);
    expect(result).toEqual({ status: STATUS.SUCCESS, tickets: list });
    expect(selectMyTickets(store.getState())).toEqual(list);
    expect(selectMyTicketsHasLoaded(store.getState())).toBe(true);
    expect(selectMyTicketsError(store.getState())).toBeNull();
  });

  it('stores the failure message and keeps no list', async () => {
    stubTicketsApi(api, {
      myTickets: () => {
        throw new Error('offline');
      },
    });

    const result = await fetchMyTickets();

    expect(result).toEqual({ status: STATUS.ERROR, message: 'offline' });
    expect(selectMyTickets(store.getState())).toBeNull();
    expect(selectMyTicketsError(store.getState())).toBe('offline');
  });
});

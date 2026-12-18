import { beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/api';

import { store } from '~/store';
import {
  clearTicketPurchase,
  selectCinemas,
  selectCinemasError,
  selectSeatMap,
  selectSeatMapError,
} from '~/store/ticketPurchase';

import { STATUS } from '~/constants';

import { apiCalls } from '~/test/api-mock';
import { stubTicketsApi } from '~/test/tickets-api-mock';
import { fetchCinemas } from '../fetchCinemas';
import { fetchHallSeats } from '../fetchHallSeats';
import { cinema, seats } from './fixtures';

// The established boundary mock: the Tasks under test are plain functions,
// so the suite needs no React and no fetch stubbing.
vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

describe('catalog fetch tasks', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(clearTicketPurchase());
  });

  it('fetchCinemas stores the hall list verbatim on success', async () => {
    const halls = [cinema('hall-1'), cinema('hall-2')];
    stubTicketsApi(api, { cinemas: () => ({ cinemas: halls }) });

    const result = await fetchCinemas();

    expect(apiCalls(api)).toEqual([
      expect.objectContaining({ path: '/api/cinemas', method: 'GET' }),
    ]);
    expect(result).toEqual({ status: STATUS.SUCCESS, cinemas: halls });
    expect(selectCinemas(store.getState())).toEqual(halls);
    expect(selectCinemasError(store.getState())).toBeNull();
  });

  it('fetchCinemas stores the failure message and keeps no halls', async () => {
    stubTicketsApi(api, {
      cinemas: () => {
        throw new Error('offline');
      },
    });

    const result = await fetchCinemas();

    expect(result).toEqual({ status: STATUS.ERROR, message: 'offline' });
    expect(selectCinemas(store.getState())).toBeNull();
    expect(selectCinemasError(store.getState())).toBe('offline');
  });

  it('fetchHallSeats stores the seat map under its hall', async () => {
    stubTicketsApi(api, {
      hallSeats: () => ({ hallId: 'hall-1', seats: seats() }),
    });

    const result = await fetchHallSeats('hall-1');

    expect(apiCalls(api)).toEqual([
      expect.objectContaining({ path: '/api/cinemas/hall-1/seats' }),
    ]);
    expect(result).toEqual({
      status: STATUS.SUCCESS,
      hallId: 'hall-1',
      seats: seats(),
    });
    expect(selectSeatMap(store.getState(), 'hall-1')).toEqual(seats());
    expect(selectSeatMap(store.getState(), 'hall-2')).toBeNull();
  });

  it('fetchHallSeats stores the failure message on error', async () => {
    stubTicketsApi(api, {
      hallSeats: () => {
        throw new Error('gone');
      },
    });

    const result = await fetchHallSeats('hall-9');

    expect(result).toEqual({ status: STATUS.ERROR, message: 'gone' });
    expect(selectSeatMap(store.getState(), 'hall-9')).toBeNull();
    expect(selectSeatMapError(store.getState())).toBe('gone');
  });
});

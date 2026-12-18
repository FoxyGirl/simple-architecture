import { cleanup, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/api';

import { store } from '~/store';
import { setSeatMap } from '~/store/ticketPurchase';

import { apiCalls } from '~/test/api-mock';
import { stubTicketsApi } from '~/test/tickets-api-mock';
import {
  resetPurchaseStore,
  resetFlowRouter,
} from '../../../tests/flowHarness';
import { prepareDraft, renderStep, seats } from './seatStepHarness';

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();

  return { ...actual, useNavigate: () => vi.fn() };
});

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

describe('useSeatStep seat map', () => {
  beforeEach(() => {
    resetFlowRouter();
    resetPurchaseStore();
    api.mockReset();
  });

  afterEach(cleanup);

  it('prepares the cached seat map as rows with occupied and selected flags', () => {
    store.dispatch(setSeatMap({ hallId: 'hall-1', seats: seats() }));
    prepareDraft();

    const { result } = renderStep();

    expect(result.current.isEmpty).toBe(false);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.seatRows).toEqual([
      {
        id: 'A',
        label: 'A',
        seats: [
          {
            id: 'A1',
            row: 'A',
            number: 1,
            label: 'Seat A1',
            isOccupied: false,
            isSelected: false,
          },
          {
            id: 'A2',
            row: 'A',
            number: 2,
            label: 'Seat A2',
            isOccupied: true,
            isSelected: false,
          },
        ],
      },
      {
        id: 'C',
        label: 'C',
        seats: [
          {
            id: 'C5',
            row: 'C',
            number: 5,
            label: 'Seat C5',
            isOccupied: false,
            isSelected: false,
          },
        ],
      },
    ]);
    expect(api).not.toHaveBeenCalled();
  });

  it('fetches a cold seat map through the Task', async () => {
    prepareDraft();
    stubTicketsApi(api, {
      hallSeats: () => ({ hallId: 'hall-1', seats: seats() }),
    });

    const { result } = renderStep();

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(apiCalls(api)).toEqual([
      expect.objectContaining({ path: '/api/cinemas/hall-1/seats' }),
    ]);
    expect(result.current.seatRows.map(({ label }) => label)).toEqual([
      'A',
      'C',
    ]);
  });
});

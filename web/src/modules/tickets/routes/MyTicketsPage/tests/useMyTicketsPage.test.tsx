import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/api';
import { store } from '~/store';
import { clearSession, setSession } from '~/store/session';
import { clearTickets } from '~/store/tickets';
import { apiCalls } from '~/test/api-mock';
import { stubTicketsApi } from '~/test/tickets-api-mock';

import { useMyTicketsPage } from '../logic/useMyTicketsPage';

import {
  navigate,
  resetFlowRouter,
} from '~/modules/tickets/flows/buyTickets/tests/flowHarness';

import { ticket } from './fixtures';

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();

  return { ...actual, useNavigate: () => navigate };
});

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

const renderPage = () => renderHook(() => useMyTicketsPage(), { wrapper });

describe('useMyTicketsPage', () => {
  beforeEach(() => {
    resetFlowRouter();
    api.mockReset();
    store.dispatch(clearTickets());
    store.dispatch(clearSession());
    store.dispatch(setSession({ email: 'ada@test.dev' }));
  });

  afterEach(cleanup);

  it('loads the signed-in user tickets and prepares the cards', async () => {
    stubTicketsApi(api, { myTickets: () => ({ tickets: [ticket()] }) });

    const { result } = renderPage();

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(apiCalls(api)).toEqual([
      expect.objectContaining({ path: '/api/tickets', method: 'GET' }),
    ]);
    expect(result.current.hasTickets).toBe(true);
    expect(result.current.isEmpty).toBe(false);
    expect(result.current.hasUpcoming).toBe(true);
    expect(result.current.hasPast).toBe(false);
    expect(result.current.upcomingCards).toEqual([
      {
        id: '8f3a2c1b-0000-4000-8000-000000000000',
        showName: 'Show 11',
        posterUrl: null,
        hallName: 'Hall 1 · Nova',
        showtimeLabel: 'Sat, Dec 19 · 18:30',
        seatLabel: 'Row C · Seat 7',
        code: '#TKT-8F3A2',
        purchasedLabel: 'Purchased Dec 17, 2026',
        isPast: false,
      },
    ]);
    expect(result.current.subhead).toContain('ada@test.dev');
  });

  it('exposes a failed fetch as the error state', async () => {
    stubTicketsApi(api, {
      myTickets: () => {
        throw new Error('offline');
      },
    });

    const { result } = renderPage();

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.errorMessage).toBe('offline');
    expect(result.current.hasTickets).toBe(false);
    expect(result.current.isEmpty).toBe(false);
    expect(result.current.isLoading).toBe(false);
  });

  it('marks a settled empty list as the empty state', async () => {
    stubTicketsApi(api, { myTickets: () => ({ tickets: [] }) });

    const { result } = renderPage();

    await waitFor(() => expect(result.current.isEmpty).toBe(true));

    expect(result.current.hasTickets).toBe(false);
    expect(result.current.isLoading).toBe(false);

    act(() => result.current.onBrowseShows());

    expect(navigate).toHaveBeenCalledWith('/');
  });
});

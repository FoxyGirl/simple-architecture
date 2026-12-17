import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/api';
import { store } from '~/store';
import { clearSession, setSession } from '~/store/session';
import { clearTickets } from '~/store/tickets';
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

const cardIds = (cards: { id: string }[]) => cards.map((card) => card.id);

const pastTicket = (id: string, startsAt: string) =>
  ticket(id, [{ row: 'A', number: 1 }], startsAt);

// The upcoming/past split of the prepared cards: upcoming keeps the server
// order (soonest first), the past section reads most recent first.
describe('useMyTicketsPage upcoming/past split', () => {
  beforeEach(() => {
    resetFlowRouter();
    api.mockReset();
    store.dispatch(clearTickets());
    store.dispatch(clearSession());
    store.dispatch(setSession({ email: 'ada@test.dev' }));
  });

  afterEach(cleanup);

  it('partitions mixed lists, past cards most recent first', async () => {
    const mixed = [
      pastTicket('t-old', '2026-12-01T18:00:00.000Z'),
      ticket(),
      pastTicket('t-new', '2026-12-05T18:00:00.000Z'),
    ];
    stubTicketsApi(api, { myTickets: () => ({ tickets: mixed }) });

    const { result } = renderPage();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(cardIds(result.current.upcomingCards)).toEqual([
      '8f3a2c1b-0000-4000-8000-000000000000',
    ]);
    expect(cardIds(result.current.pastCards)).toEqual(['t-new', 't-old']);
    expect(result.current.hasUpcoming).toBe(true);
    expect(result.current.hasPast).toBe(true);
  });

  it('exposes a past-only list without upcoming cards', async () => {
    const pastOnly = [pastTicket('t-old', '2026-12-01T18:00:00.000Z')];
    stubTicketsApi(api, { myTickets: () => ({ tickets: pastOnly }) });

    const { result } = renderPage();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.upcomingCards).toEqual([]);
    expect(result.current.hasUpcoming).toBe(false);
    expect(result.current.hasPast).toBe(true);
    expect(result.current.hasTickets).toBe(true);
    expect(result.current.isEmpty).toBe(false);
  });
});

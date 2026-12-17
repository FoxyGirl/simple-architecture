import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/api';
import { store } from '~/store';
import { clearTicketPurchase, setCinemas } from '~/store/ticketPurchase';
import { stubTicketsApi } from '~/test/tickets-api-mock';

import { cinema } from '../../tests/wizardHarness';

import { useCinemas } from '../useCinemas';

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

const renderCinemas = () => renderHook(() => useCinemas(), { wrapper });

describe('useCinemas', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(clearTicketPurchase());
  });

  afterEach(cleanup);

  it('fetches a cold catalog and settles the loading flag', async () => {
    const halls = [cinema('hall-1', 'Hall 1 · Nova')];
    stubTicketsApi(api, { cinemas: () => ({ cinemas: halls }) });

    const { result } = renderCinemas();

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.cinemas).toEqual(halls);
    expect(api).toHaveBeenCalledOnce();
  });

  it('uses the cached catalog without a request', () => {
    const halls = [cinema('hall-1', 'Hall 1 · Nova')];
    store.dispatch(setCinemas(halls));

    const { result } = renderCinemas();

    expect(result.current.isLoading).toBe(false);
    expect(result.current.cinemas).toEqual(halls);
    expect(api).not.toHaveBeenCalled();
  });
});

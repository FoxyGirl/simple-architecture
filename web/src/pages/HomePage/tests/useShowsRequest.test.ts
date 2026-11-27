import { act } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/api/request';
import { store } from '~/store';
import { searchCalls, stubApi } from '~/test/api-mock';
import type { SearchPage } from '~/types';

import {
  office,
  page,
  renderShowsRequest,
  runSelection,
} from './showsRequestHarness';

vi.mock('~/api/request', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/api/request')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

describe('useShowsRequest', () => {
  beforeEach(() => {
    api.mockReset();
    stubApi(api, { search: () => page(['Comedy', 'Drama']) });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('runs the selection through the Task and settles the loading flag', async () => {
    const { result } = renderShowsRequest();
    await runSelection(result, office);

    expect(result.current.isLoading).toBe(false);
    expect(searchCalls(api)).toHaveLength(1);
    expect(store.getState().shows.selection).toEqual(office);
  });

  it('starts out loading when the page mounts on a stored search', () => {
    const { result } = renderShowsRequest(true);

    expect(result.current.isLoading).toBe(true);
  });

  it('dedupes an identical selection against the last run', async () => {
    const { result } = renderShowsRequest();
    await runSelection(result, office);
    await runSelection(result, { ...office });

    expect(searchCalls(api)).toHaveLength(1);
  });

  it('applies the idle selection without a request', async () => {
    const { result } = renderShowsRequest();
    await runSelection(result, { search: '', genre: 'All genres', page: 1 });

    expect(result.current.isLoading).toBe(false);
    expect(searchCalls(api)).toHaveLength(0);
  });

  it('keeps the loading flag until the request settles', async () => {
    let resolvePage!: (page: SearchPage) => void;

    stubApi(api, {
      search: () =>
        new Promise<SearchPage>((resolve) => {
          resolvePage = resolve;
        }),
    });

    const { result } = renderShowsRequest();

    act(() => {
      result.current.runRequest(office);
    });
    expect(result.current.isLoading).toBe(true);

    await act(async () => {
      resolvePage(page(['Comedy']));
    });

    expect(result.current.isLoading).toBe(false);
  });
});

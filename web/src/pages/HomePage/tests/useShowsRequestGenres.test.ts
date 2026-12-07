import { act } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/apiClient';
import { store } from '~/store';
import { genresCalls, stubApi } from '~/test/api-mock';
import type { GenresResponse } from '~/types';

import {
  office,
  page,
  renderShowsRequest,
  runSelection,
} from './showsRequestHarness';

vi.mock('~/libs/apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/apiClient')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

const OFFICE_GENRES: GenresResponse = { genres: ['Comedy', 'Drama'] };

// A query-level run owns both resources of the query: the page and — because
// the genre list depends only on the search term — the genres. Selection runs
// live in the ResultsFrame suites and never touch the genres.
describe('useShowsRequest genre-list runs', () => {
  beforeEach(() => {
    api.mockReset();
    stubApi(api, { search: () => page(), genres: () => OFFICE_GENRES });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('a query-level run fetches the page and the genres together', async () => {
    const { result } = renderShowsRequest();
    await runSelection(result, office);

    expect(genresCalls(api)).toHaveLength(1);
    expect(genresCalls(api)[0]?.params.get('q')).toBe('office');
    expect(store.getState().shows.genres).toEqual(OFFICE_GENRES.genres);
  });

  it('dedupes the genre list together with the selection', async () => {
    const { result } = renderShowsRequest();
    await runSelection(result, office);
    await runSelection(result, { ...office });

    expect(genresCalls(api)).toHaveLength(1);
  });

  it('applies the idle selection without fetching genres', async () => {
    const { result } = renderShowsRequest();
    await runSelection(result, { search: '', genre: 'All genres', page: 1 });

    expect(genresCalls(api)).toHaveLength(0);
  });

  it('keeps the loading flag until the genres request settles', async () => {
    let resolveGenres!: (genres: GenresResponse) => void;

    stubApi(api, {
      search: () => page(),
      genres: () =>
        new Promise<GenresResponse>((resolve) => {
          resolveGenres = resolve;
        }),
    });

    const { result } = renderShowsRequest();

    act(() => {
      result.current.runRequest(office);
    });
    await act(async () => {
      await Promise.resolve();
    });

    // The page landed, but the chips of this query are still in flight.
    expect(result.current.isLoading).toBe(true);

    await act(async () => {
      resolveGenres(OFFICE_GENRES);
    });

    expect(result.current.isLoading).toBe(false);
    expect(store.getState().shows.genres).toEqual(OFFICE_GENRES.genres);
  });
});

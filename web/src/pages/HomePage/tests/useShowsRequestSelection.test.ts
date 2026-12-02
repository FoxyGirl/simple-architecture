import { act } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/apiClient';
import { genresCalls, searchCalls, stubApi } from '~/test/api-mock';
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

describe('useShowsRequest retries and discards', () => {
  beforeEach(() => {
    api.mockReset();
    stubApi(api, { search: () => page(), genres: () => OFFICE_GENRES });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('retry re-issues the selection the dedupe would skip', async () => {
    const { result } = renderShowsRequest();
    await runSelection(result, office);

    await act(async () => {
      result.current.retry(office);
    });

    expect(searchCalls(api)).toHaveLength(2);
    expect(result.current.isLoading).toBe(false);
  });

  it('retry re-fetches the genre list of the query as well', async () => {
    const { result } = renderShowsRequest();
    await runSelection(result, office);

    await act(async () => {
      result.current.retry(office);
    });

    expect(genresCalls(api)).toHaveLength(2);
    expect(genresCalls(api)[1]?.params.get('q')).toBe('office');
  });

  it('does not dedupe a re-issue after the search was discarded', async () => {
    const { result } = renderShowsRequest();
    await runSelection(result, office);
    act(() => result.current.abortSearch());
    await runSelection(result, office);

    expect(searchCalls(api)).toHaveLength(2);
    expect(genresCalls(api)).toHaveLength(2);
  });

  it('settles the loading flag when the search is discarded mid-run', async () => {
    stubApi(api, {
      search: (call) =>
        new Promise((_, reject) => {
          call.signal?.addEventListener('abort', () =>
            reject(Object.assign(new Error('aborted'), { name: 'AbortError' })),
          );
        }),
      genres: (call) =>
        new Promise((_, reject) => {
          call.signal?.addEventListener('abort', () =>
            reject(Object.assign(new Error('aborted'), { name: 'AbortError' })),
          );
        }),
    });

    const { result } = renderShowsRequest();

    act(() => {
      result.current.runRequest(office);
    });
    expect(result.current.isLoading).toBe(true);

    act(() => result.current.abortSearch());

    expect(result.current.isLoading).toBe(false);
    // The discarded genres run left the store untouched as well.
    expect(genresCalls(api)).toHaveLength(1);
  });
});

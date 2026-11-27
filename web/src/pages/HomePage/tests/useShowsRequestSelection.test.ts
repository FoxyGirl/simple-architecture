import { act } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/api/request';
import { searchCalls, stubApi } from '~/test/api-mock';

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

describe('useShowsRequest retries and discards', () => {
  beforeEach(() => {
    api.mockReset();
    stubApi(api, { search: () => page(['Comedy', 'Drama']) });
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

  it('does not dedupe a re-issue after the search was discarded', async () => {
    const { result } = renderShowsRequest();
    await runSelection(result, office);
    act(() => result.current.abortSearch());
    await runSelection(result, office);

    expect(searchCalls(api)).toHaveLength(2);
  });

  it('settles the loading flag when the search is discarded mid-run', async () => {
    stubApi(api, {
      search: (call) =>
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
  });
});

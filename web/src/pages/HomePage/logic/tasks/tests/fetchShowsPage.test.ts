import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { STATUS } from '~/constants';

import { requestJson } from '~/libs/apiClient';
import { store } from '~/store';
import { selectShowsError, setShowsError, setShowsResult } from '~/store/shows';
import { lastSearchCall, searchSelection, stubApi } from '~/test/api-mock';

import { abortShowsFetch, fetchShowsPage } from '../fetchShowsPage';

import { PAGE_OK, REQUEST, SENTINEL } from './helpers';

vi.mock('~/libs/apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/apiClient')>();
  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

describe('fetchShowsPage Task', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(setShowsResult(SENTINEL));
  });

  afterEach(() => {
    abortShowsFetch();
  });

  it('requests the explicit query/genre/page and stores the result', async () => {
    store.dispatch(setShowsError('stale failure'));
    stubApi(api, { search: () => PAGE_OK });

    const result = await fetchShowsPage(REQUEST);

    expect(lastSearchCall(api)?.params.get('q')).toBe('office');
    expect(searchSelection(lastSearchCall(api))).toEqual({
      genre: 'Comedy',
      page: 2,
    });
    expect(result).toEqual({ status: STATUS.SUCCESS, page: PAGE_OK });
    expect(store.getState().shows.result).toEqual(PAGE_OK);
    expect(selectShowsError(store.getState())).toBeNull();
  });

  it('on a request failure reports the message and stores it as the error', async () => {
    stubApi(api, {
      search: () => {
        throw new Error('API request failed with status 500');
      },
    });

    const result = await fetchShowsPage(REQUEST);

    expect(result).toEqual({
      status: STATUS.ERROR,
      message: 'API request failed with status 500',
    });
    expect(store.getState().shows.result).toEqual(SENTINEL);
    expect(selectShowsError(store.getState())).toBe(
      'API request failed with status 500',
    );
  });

  it('exposes a plain function interface — no React hooks, no other state', async () => {
    const taskModule = await import('../fetchShowsPage');

    expect(Object.keys(taskModule).sort()).toEqual([
      'abortShowsFetch',
      'fetchShowsPage',
    ]);
    expect(
      Object.values(taskModule).every((fn) => typeof fn === 'function'),
    ).toBe(true);
  });
});

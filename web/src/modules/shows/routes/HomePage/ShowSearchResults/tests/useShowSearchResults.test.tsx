import { renderHook, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { beforeEach, describe, expect, it } from 'vitest';

import { store } from '~/store';
import {
  setShowsError,
  setShowsGenresError,
  setShowsResult,
} from '~/store/shows';

import type { SearchPage, Show } from '~/types/show';
import type { SearchStatus } from '../../types';

import { STATUS } from '~/constants';

import { useShowSearchResults } from '../logic/useShowSearchResults';

const show = (id: number, name: string): Show =>
  ({ id, name, genres: ['Drama'] }) as Show;

const storedPage: SearchPage = {
  shows: [show(1, 'Show One')],
  page: 2,
  pageCount: 3,
  totalCount: 7,
};

const emptyPage: SearchPage = { ...storedPage, shows: [], totalCount: 0 };

const render = (
  page: SearchPage,
  status: SearchStatus,
  error: string | null = null,
) => {
  store.dispatch(setShowsResult(page));
  store.dispatch(setShowsError(error));
  store.dispatch(setShowsGenresError(null));

  return renderHook(() => useShowSearchResults({ status }), {
    wrapper: ({ children }) => <Provider store={store}>{children}</Provider>,
  });
};

describe('useShowSearchResults', () => {
  beforeEach(() => {
    store.dispatch(setShowsResult(storedPage));
  });

  it('exposes the frame on a successful result', () => {
    const { result } = render(storedPage, STATUS.SUCCESS);

    expect(result.current.hasDataFrame).toBe(true);
    expect(result.current.isEmptyResponse).toBe(false);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.errorMessage).toBeNull();
  });

  it('reports an empty success without a frame', () => {
    const { result } = render(emptyPage, STATUS.SUCCESS);

    expect(result.current.hasDataFrame).toBe(false);
    expect(result.current.isEmptyResponse).toBe(true);
  });

  it('invalidates the whole block during a query load', () => {
    const { result } = render(storedPage, STATUS.LOADING);

    expect(result.current.hasDataFrame).toBe(false);
    expect(result.current.isLoading).toBe(true);
  });

  it('reports an error without a frame and exposes its message', () => {
    const message = 'TVmaze search failed with status 502';
    const { result } = render(storedPage, STATUS.ERROR, message);

    expect(result.current.hasDataFrame).toBe(false);
    expect(result.current.isError).toBe(true);
    expect(result.current.errorMessage).toBe(message);
  });

  it('surfaces the genres failure of a query-level run as the error message', () => {
    const { result } = render(storedPage, STATUS.ERROR);

    act(() => {
      store.dispatch(setShowsGenresError('genres request failed'));
    });

    expect(result.current.isError).toBe(true);
    expect(result.current.errorMessage).toBe('genres request failed');
  });

  it('reports the idle state without a frame', () => {
    const { result } = render(storedPage, STATUS.IDLE);

    expect(result.current.hasDataFrame).toBe(false);
    expect(result.current.isIdle).toBe(true);
  });
});

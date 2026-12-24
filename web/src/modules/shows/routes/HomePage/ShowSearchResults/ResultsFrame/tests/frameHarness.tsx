import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';

import { store } from '~/store';
import {
  setShowsError,
  setShowsGenres,
  setShowsResult,
  setShowsSelection,
} from '~/store/shows';

import type { SearchPage, Show } from '~/types/show';
import type { SearchState } from '~/utils/search-state/types';

import { useResultsFrame } from '../logic/useResultsFrame';

export const show = (id: number, name: string): Show =>
  ({ id, name, genres: ['Drama'] }) as Show;

export const envelope = (over: Partial<SearchPage> = {}): SearchPage => ({
  shows: [],
  page: 1,
  pageCount: 1,
  totalCount: 0,
  ...over,
});

// The frame's baseline: page 2 is on screen while page 3 is requested.
export const storedPage = envelope({
  shows: [show(1, 'Show One')],
  page: 2,
  pageCount: 3,
  totalCount: 7,
});

// The genre list of the query — its own Entity region, which the frame's
// selection loads never replace.
export const storedGenres = ['Comedy', 'Drama'];

export const selection: SearchState = {
  search: 'office',
  genre: 'Drama',
  page: 3,
};

export const resetFrame = () => {
  store.dispatch(setShowsResult(storedPage));
  store.dispatch(setShowsGenres(storedGenres));
  store.dispatch(setShowsSelection(selection));
  store.dispatch(setShowsError(null));
};

export const renderFrame = () =>
  renderHook(() => useResultsFrame(), {
    wrapper: ({ children }) => <Provider store={store}>{children}</Provider>,
  });

export const deferred = () => {
  let resolve!: (page: SearchPage) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<SearchPage>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
};

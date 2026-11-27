import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { beforeEach, describe, expect, it } from 'vitest';

import { store } from '~/store';
import { replaceSearchResult, replaceSearchState } from '~/store/shows';
import type { SearchPage, Show } from '~/types';

import { useResultsFrame } from '../ResultsFrame/logic/useResultsFrame';

const show = (id: number, name: string): Show =>
  ({ id, name, genres: ['Drama'] }) as Show;

const storedPage: SearchPage = {
  shows: [show(1, 'Show One')],
  page: 2,
  pageCount: 3,
  totalCount: 7,
  genres: ['Comedy', 'Drama'],
};

const selection = { search: 'office', genre: 'Drama', page: 3 };

const render = (isSelectionLoad: boolean) =>
  renderHook(() => useResultsFrame({ isSelectionLoad }), {
    wrapper: ({ children }) => <Provider store={store}>{children}</Provider>,
  });

describe('useResultsFrame', () => {
  beforeEach(() => {
    store.dispatch(replaceSearchResult(storedPage));
    store.dispatch(replaceSearchState(selection));
  });

  it('prepares the result and selection values from the store', () => {
    const { result } = render(false);

    expect(result.current).toEqual({
      shows: storedPage.shows,
      pageCount: 3,
      totalCount: 7,
      genres: ['Comedy', 'Drama'],
      genre: 'Drama',
      queryEcho: 'office',
      page: 2,
    });
  });

  it('follows the selected page while a selection load is pending', () => {
    const { result } = render(true);

    expect(result.current.page).toBe(3);
    expect(result.current.queryEcho).toBe('office');
  });
});

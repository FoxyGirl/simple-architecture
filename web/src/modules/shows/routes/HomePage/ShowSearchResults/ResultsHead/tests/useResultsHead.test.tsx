import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';

import { store } from '~/store';
import { setShowsResult, setShowsSelection } from '~/store/shows';

import type { SearchPage } from '~/types/show';

import { ALL_GENRES } from '~/constants';

import { useResultsHead } from '../logic/useResultsHead';

const renderHead = (totalCount: number, genre: string, search: string) => {
  const page: SearchPage = {
    shows: [],
    page: 1,
    pageCount: 1,
    totalCount,
  };

  store.dispatch(setShowsResult(page));
  store.dispatch(setShowsSelection({ search, genre, page: 1 }));

  return renderHook(() => useResultsHead(), {
    wrapper: ({ children }) => <Provider store={store}>{children}</Provider>,
  });
};

describe('useResultsHead', () => {
  it('prepares the plural count labels for its two layouts', () => {
    const { result } = renderHead(7, ALL_GENRES, 'office');

    expect(result.current.countLabel).toBe('7 shows found');
    expect(result.current.compactCountLabel).toBe('7 shows');
  });

  it('prepares the singular count labels', () => {
    const { result } = renderHead(1, ALL_GENRES, 'office');

    expect(result.current.countLabel).toBe('1 show found');
    expect(result.current.compactCountLabel).toBe('1 show');
  });

  it('echoes the applied query and hides the filter for all genres', () => {
    const { result } = renderHead(7, ALL_GENRES, 'office');

    expect(result.current.resultsEcho).toEqual({
      query: 'for “office”',
      filter: null,
    });
  });

  it('echoes the applied genre as the filter', () => {
    const { result } = renderHead(7, 'Drama', 'office');

    expect(result.current.resultsEcho).toEqual({
      query: 'for “office”',
      filter: 'filtered by Drama',
    });
  });
});

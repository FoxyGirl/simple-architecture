import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';

import { store } from '~/store';
import { setShowsGenres, setShowsSelection } from '~/store/shows';

import { ALL_GENRES } from '~/constants';

import { useGenreFilter } from '../logic/useGenreFilter';

const renderFilter = (genres: string[], activeGenre: string) => {
  store.dispatch(setShowsGenres(genres));
  store.dispatch(
    setShowsSelection({ search: 'office', genre: activeGenre, page: 1 }),
  );

  return renderHook(() => useGenreFilter(), {
    wrapper: ({ children }) => <Provider store={store}>{children}</Provider>,
  });
};

describe('useGenreFilter', () => {
  it('prepares the all-genres chip ahead of the stored genres', () => {
    const { result } = renderFilter(['Comedy', 'Drama'], 'Drama');

    expect(result.current.chips).toEqual([ALL_GENRES, 'Comedy', 'Drama']);
  });

  it('exposes the applied genre as the active chip', () => {
    const { result } = renderFilter(['Comedy', 'Drama'], 'Drama');

    expect(result.current.activeGenre).toBe('Drama');
  });

  it('keeps all genres active for the default selection', () => {
    const { result } = renderFilter([], ALL_GENRES);

    expect(result.current.chips).toEqual([ALL_GENRES]);
    expect(result.current.activeGenre).toBe(ALL_GENRES);
  });
});

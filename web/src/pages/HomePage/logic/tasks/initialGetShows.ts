import { store } from '~/store';
import { selectSearchState } from '~/store/shows';

import type { SearchApplyResult } from '../../types';

import { applySearchState } from './applySearchState';
import { fetchGenres } from './fetchGenres';

/**
 * The initial-fetch Task, the HomePage analogue of `initialGetFavorites`:
 * it takes no arguments and restores what the Entity carries — the applied
 * search, genre and page read from the store are the selection a mount
 * re-runs, so revisiting the page within a session fetches its stored
 * selection while a fresh boot stays idle. A non-empty search is a
 * query-level run: the page and its genre list load in parallel, exactly
 * as the search field's committed runs do. The outcome of the page fetch is
 * returned to the caller; both failures land in the Entity's error regions.
 */
export const initialGetShows = async (): Promise<SearchApplyResult> => {
  const selection = selectSearchState(store.getState());
  console.log('\n\n initialGetShows selection =', selection);

  if (!selection.search) return { status: 'idle' };

  const [result, genresResult] = await Promise.all([
    applySearchState(selection),
    fetchGenres(selection.search),
  ]);

  console.log('\n\n initialGetShows result =', result);

  console.log('initialGetShows genresResult =', genresResult);

  return result;
};

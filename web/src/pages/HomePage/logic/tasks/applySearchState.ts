import { store } from '~/store';
import {
  setShowsError,
  setShowsGenresError,
  setShowsSelection,
} from '~/store/shows';
import { toRequest, type SearchState } from '~/utils';

import type { SearchApplyResult } from '../../types';

import { abortShowsFetch, fetchShowsPage } from './fetchShowsPage';
import { abortGenresFetch } from './fetchGenres';

/**
 * The selection Task: stores the next selection the Presenter computed and
 * loads the data it describes in one operation. An empty search is the idle
 * state — the store is still updated, but the in-flight fetches of the query
 * it owns (the page and its genre list) are discarded instead of loading,
 * and both failure regions are cleared.
 */
export const applySearchState = async (
  next: SearchState,
): Promise<SearchApplyResult> => {
  store.dispatch(setShowsSelection(next));

  if (!next.search) {
    abortShowsFetch();
    abortGenresFetch();
    store.dispatch(setShowsError(null));
    store.dispatch(setShowsGenresError(null));

    return { status: 'idle' };
  }

  const result = await fetchShowsPage(toRequest(next.search, next));

  return result;
};

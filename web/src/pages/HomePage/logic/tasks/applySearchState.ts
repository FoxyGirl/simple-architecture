import { store } from '~/store';
import {
  setShowsError,
  setShowsGenresError,
  setShowsSelection,
} from '~/store/shows';
import { toRequest, type SearchState } from '~/utils';

import type { SearchApplyResult } from '../../types';

import { abortShowsFetch, fetchShowsPage } from './fetchShowsPage';
import { abortGenresFetch, fetchGenres } from './fetchGenres';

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

  const [result] = await Promise.all([
    fetchShowsPage(toRequest(next)),
    fetchGenres(next.search),
  ]);

  return result;
};

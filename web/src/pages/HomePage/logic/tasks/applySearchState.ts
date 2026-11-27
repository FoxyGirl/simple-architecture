import { store } from '~/store';
import { replaceSearchState } from '~/store/shows';
import { toRequest, type SearchState } from '~/utils';

import type { SearchApplyResult } from '../../types';

import { abortShowsFetch, fetchShowsPage } from './fetchShowsPage';

/**
 * The selection Task: stores the next selection the Presenter computed and
 * loads the data it describes in one operation. An empty search is the idle
 * state — the store is still updated, but the in-flight fetch is discarded
 * instead of loading.
 */
export const applySearchState = async (
  next: SearchState,
): Promise<SearchApplyResult> => {
  store.dispatch(replaceSearchState(next));

  if (!next.search) {
    abortShowsFetch();

    return { status: 'idle' };
  }

  const result = await fetchShowsPage(toRequest(next.search, next));

  return result;
};

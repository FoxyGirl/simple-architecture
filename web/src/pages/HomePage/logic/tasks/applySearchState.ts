import { STATUS } from '~/constants';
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
  // The store's URL mirror listener rewrites the query string on its own
  // after every selection dispatch — the Task only ever writes the Entity.
  store.dispatch(setShowsSelection(next));

  if (!next.search) {
    abortShowsFetch();
    abortGenresFetch();
    store.dispatch(setShowsError(null));
    store.dispatch(setShowsGenresError(null));
    return { status: STATUS.IDLE };
  }

  const [result] = await Promise.all([
    fetchShowsPage(toRequest(next)),
    fetchGenres(next.search),
  ]);

  // A hand-edited or stale mirror can describe a page beyond the last (the
  // backend serves it clamped): the selection and its mirror then follow the
  // page that was actually served, so store, URL and pagination never
  // disagree — the same correction the favorites page selection runs.
  if (result.status === STATUS.SUCCESS && result.page.page !== next.page) {
    const served = { ...next, page: result.page.page };

    store.dispatch(setShowsSelection(served));
  }

  return result;
};

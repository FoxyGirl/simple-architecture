import { store } from '~/store';
import {
  setShowsError,
  setShowsGenresError,
  setShowsSelection,
} from '~/store/shows';

import { toRequest } from '~/utils/search-state/toRequest';
import type { SearchState } from '~/utils/search-state/types';
import type { SearchApplyResult } from '../../types';

import { STATUS } from '~/constants';

import { abortGenresFetch, fetchGenres } from './fetchGenres';
import { abortShowsFetch, fetchShowsPage } from './fetchShowsPage';

export const applySearchState = async (
  next: SearchState,
): Promise<SearchApplyResult> => {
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

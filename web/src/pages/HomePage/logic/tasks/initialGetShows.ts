import { STATUS } from '~/constants';
import { store } from '~/store';
import { selectSearchState, setShowsSelection } from '~/store/shows';

import type { SearchApplyResult } from '../../types';

import { applySearchState } from './applySearchState';

export const initialGetShows = async (): Promise<SearchApplyResult> => {
  const selection = selectSearchState(store.getState());

  if (!selection.search) {
    // The store hydrated the selection from the URL at boot; re-applying the
    // idle selection is a state no-op, but it triggers the store's URL mirror
    // listener, so a hand-edited query-less URL is normalized.
    store.dispatch(setShowsSelection(selection));

    return { status: STATUS.IDLE };
  }

  return applySearchState(selection);
};

import { store } from '~/store';
import { selectSearchState } from '~/store/shows';

import type { SearchApplyResult } from '../../types';

import { STATUS } from '~/constants';

import { applySearchState } from './applySearchState';

export const initialGetShows = async (): Promise<SearchApplyResult> => {
  const selection = selectSearchState(store.getState());

  // The store hydrated the selection from the URL at boot; without a search
  // there is nothing to restore, and the HomePage mirror effect normalizes a
  // hand-edited query-less URL on mount.
  if (!selection.search) {
    return { status: STATUS.IDLE };
  }

  return applySearchState(selection);
};

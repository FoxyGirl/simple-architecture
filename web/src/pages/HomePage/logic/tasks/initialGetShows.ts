import { STATUS } from '~/constants';
import { store } from '~/store';
import { selectSearchState } from '~/store/shows';

import type { SearchApplyResult } from '../../types';

import { applySearchState } from './applySearchState';
import { syncSelectionToUrl } from './syncSelectionToUrl';

export const initialGetShows = async (): Promise<SearchApplyResult> => {
  const selection = selectSearchState(store.getState());

  if (!selection.search) {
    // The store hydrated the selection from the URL at boot; an idle selection
    // still rewrites the mirror, so a hand-edited query-less URL is normalized.
    syncSelectionToUrl(selection);

    return { status: STATUS.IDLE };
  }

  return applySearchState(selection);
};

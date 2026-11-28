import { store } from '~/store';
import { selectSearchState } from '~/store/shows';

import type { SearchApplyResult } from '../../types';

import { applySearchState } from './applySearchState';

export const initialGetShows = async (): Promise<SearchApplyResult> => {
  const selection = selectSearchState(store.getState());

  if (!selection.search) return { status: 'idle' };

  return applySearchState(selection);
};

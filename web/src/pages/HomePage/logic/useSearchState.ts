import { useSelector } from 'react-redux';

import { selectSearchState } from '~/store/shows';
import type { SearchState } from '~/utils';

/**
 * The applied selection the HomePage coordinates. The Entity is its single
 * source of truth.
 */
export const useSearchState = (): SearchState => useSelector(selectSearchState);

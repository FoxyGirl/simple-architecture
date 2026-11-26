import { useSelector } from 'react-redux';

import { selectSearchState } from '~/store';
import type { SearchState } from '~/utils';

/**
 * The applied selection the HomePage coordinates. The Entity is its single
 * source of truth; the URL only written its mirror and seeds it on load.
 */
export const useSearchState = (): SearchState => useSelector(selectSearchState);

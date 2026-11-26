import { FAVORITES_PATH } from '~/constants';
import { parsePageParam } from '~/utils';

import type { FavoritesSelection } from './types';

/**
 * The boot-time selection: the page the URL describes when the app boots on
 * the Favorites route, otherwise the first page — the route is entered later
 * and mount synchronization reads the URL then.
 */
export const initializeFavoritesSelection = (): FavoritesSelection => {
  if (window.location.pathname !== FAVORITES_PATH) return { page: 1 };

  return {
    page: parsePageParam(
      new URLSearchParams(window.location.search).get('page'),
    ),
  };
};

import { store } from '~/store';
import { replaceFavoritesSelection } from '~/store/favorites';

import { fetchFavoritesPage } from './fetchFavoritesPage';

/**
 * The page-selection Task: stores the requested page and loads its list in
 * one operation. The page arrives as an explicit argument; the store is only
 * mutated through `store.dispatch`, and the fetch outcome is returned to the
 * caller.
 */
export const applyFavoritesPage = (page: number) => {
  store.dispatch(replaceFavoritesSelection({ page }));

  return fetchFavoritesPage(page);
};

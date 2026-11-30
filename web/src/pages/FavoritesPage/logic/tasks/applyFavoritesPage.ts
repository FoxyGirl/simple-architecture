import { STATUS } from '~/constants';
import { store } from '~/store';
import { setFavoritesSelection } from '~/store/favorites';

import type { FavoritesListResult } from '../../types';

import { fetchFavoritesPage } from './fetchFavoritesPage';

/**
 * The page-selection Task: stores the requested page and loads its list in
 * one operation — the store's URL mirror listener rewrites the query string
 * on its own after every selection dispatch. The page arrives as an explicit
 * argument; the store is only mutated through `store.dispatch`, and the
 * fetch outcome is returned to the caller. A page beyond the last (a
 * hand-edited or stale mirror) is served clamped by the backend: the
 * selection and its mirror then follow the page that was actually served,
 * so store, URL and pagination never disagree.
 */
export const applyFavoritesPage = async (
  page: number,
): Promise<FavoritesListResult> => {
  store.dispatch(setFavoritesSelection({ page }));

  const result = await fetchFavoritesPage(page);

  if (result.status === STATUS.SUCCESS && result.list.page !== page) {
    store.dispatch(setFavoritesSelection({ page: result.list.page }));
  }

  return result;
};

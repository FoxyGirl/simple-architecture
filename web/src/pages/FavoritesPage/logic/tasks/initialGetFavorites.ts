import { store } from '~/store';
import { selectFavoritesPage } from '~/store/favorites';

import { applyFavoritesPage } from './applyFavoritesPage';

/**
 * The initial-restore Task of the FavoritesPage: reopens the page the store
 * holds — the boot hydration seeded it from the URL mirror on a reload or a
 * deep link, and an in-app visit keeps the selection of the previous visit.
 * The selection Task normalizes an invalid or clamped page on its own.
 */
export const initialGetFavorites = () =>
  applyFavoritesPage(selectFavoritesPage(store.getState()));

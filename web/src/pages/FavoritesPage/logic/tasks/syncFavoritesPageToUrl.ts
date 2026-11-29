import type { FavoritesSelection } from '~/store/favorites';
import { toFavoritesParams } from '~/utils';

/**
 * Mirrors the applied favorites list selection into the URL query string
 * with `history.replaceState`: no history entry is created and nothing
 * navigates — the address bar follows the store, never the other way round.
 * The Redux Entity stays the single source of truth for the selection.
 */
export const syncFavoritesPageToUrl = (selection: FavoritesSelection): void => {
  const { pathname } = window.location;

  window.history.replaceState(
    null,
    '',
    `${pathname}${toFavoritesParams(selection)}`,
  );
};

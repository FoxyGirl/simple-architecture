import type { FavoritesPageSelection } from './types';

import { PAGE_PARAM } from './constants';

/**
 * The selection a mirrored query string describes. A missing, empty or
 * invalid page falls back to the first page, so a hand-edited URL can never
 * produce a broken selection.
 */
export const fromFavoritesParams = (search: string): FavoritesPageSelection => {
  const page = Number(new URLSearchParams(search).get(PAGE_PARAM));

  return { page: Number.isInteger(page) && page > 1 ? page : 1 };
};

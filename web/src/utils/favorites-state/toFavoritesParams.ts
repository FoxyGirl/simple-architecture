import { PAGE_PARAM } from './constants';
import type { FavoritesPageSelection } from './types';

/**
 * The favorites selection serialized as the query string of its URL mirror
 * (`?page=…`). The default page is omitted, so the first page mirrors as the
 * bare pathname.
 */
export const toFavoritesParams = ({ page }: FavoritesPageSelection): string =>
  page > 1 ? `?${PAGE_PARAM}=${page}` : '';

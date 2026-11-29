/** The URL query parameter name of the favorites page mirror. */
const PAGE_PARAM = 'page';

/**
 * The applied favorites list selection: the requested page. The Redux
 * `favorites` Entity owns it as the single source of truth; the URL mirrors
 * it. The shape is structural so the codec stays independent of the Entity.
 */
type FavoritesPageSelection = {
  page: number;
};

/**
 * The favorites selection serialized as the query string of its URL mirror
 * (`?page=…`). The default page is omitted, so the first page mirrors as the
 * bare pathname.
 */
export const toFavoritesParams = ({ page }: FavoritesPageSelection): string =>
  page > 1 ? `?${PAGE_PARAM}=${page}` : '';

/**
 * The selection a mirrored query string describes. A missing, empty or
 * invalid page falls back to the first page, so a hand-edited URL can never
 * produce a broken selection.
 */
export const fromFavoritesParams = (search: string): FavoritesPageSelection => {
  const page = Number(new URLSearchParams(search).get(PAGE_PARAM));

  return { page: Number.isInteger(page) && page > 1 ? page : 1 };
};

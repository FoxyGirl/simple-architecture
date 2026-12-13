/**
 * The applied favorites list selection: the requested page. The Redux
 * `favorites` Entity owns it as the single source of truth; the URL mirrors
 * it. The shape is structural so the codec stays independent of the Entity.
 */
export type FavoritesPageSelection = {
  page: number;
};

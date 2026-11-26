import type { Show } from '~/types';

/** The requested favorites list page, mirrored by the URL. */
export type FavoritesSelection = {
  page: number;
};

/**
 * The favorites Entity state: the URL-derived selection of the list page, the
 * backend-synced mirror and the transient overlay of in-flight toggles. The
 * favorite `ids` — what the heart states read — plus the shows and total count
 * of the last fetched favorites page are stored verbatim as the backend
 * reports them. `pendingToggles` records the optimistic target of every
 * running toggle write (show id -> target favorite state); the selectors
 * overlay it on the mirrored ids, and it is cleared on every settle. The
 * backend owns the favorites storage; the client mirrors it and holds no
 * authoritative data. The served page metadata stays in the fetch result the
 * Presenter derives `pageCount` from. No presentation state. `clearFavorites`
 * restores this empty state on sign-in, logout and a failed boot restore, so
 * the Entity never carries another user's data.
 */
export type FavoritesState = {
  selection: FavoritesSelection;
  ids: number[];
  pendingToggleIds: number[];
  shows: Show[] | null;
  totalCount: number;
};

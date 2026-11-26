import type { SearchPage } from '~/types';

// The request shape belongs to the shared URL codec that produces it; it is
// re-exported here for the page's own consumers (presenters and tasks).
export type { SearchRequest } from '~/utils';

/**
 * Which part of the results a loading state replaces. `'full'` covers a load
 * that invalidates the whole block (the query changed), `'cards'` a selection
 * load (genre/page) that only replaces the show cards.
 */
export type LoadingScope = 'full' | 'cards';

/**
 * The prepared favorites-count button: the backend-synced count and the
 * navigation action. It is `null` while signed out, when the guest sign-in
 * prompt renders in its place.
 */
export type FavoritesButton = {
  count: number;
  onClick: () => void;
};

/**
 * The outcome of a shows-fetch Task run, returned to the caller. `'aborted'`
 * means the request was superseded or cancelled and stored nothing;
 * `'error'` carries the message the request layer reported.
 */
export type ShowsFetchResult =
  | { status: 'success'; page: SearchPage }
  | { status: 'error'; message: string }
  | { status: 'aborted' };

/**
 * The outcome of an `applySearchState` run: the fetch result, or `'idle'`
 * when the selection described an empty search — the store was updated and
 * the in-flight fetch discarded instead of loading.
 */
export type SearchApplyResult = ShowsFetchResult | { status: 'idle' };

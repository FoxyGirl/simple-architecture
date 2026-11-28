import type { SearchPage } from '~/types';

// The request shape belongs to the shared URL codec that produces it; it is
// re-exported here for the page's own consumers (presenters and tasks).
export type { SearchRequest } from '~/utils';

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
 * The outcome of an `applySearchState` run: the page fetch result, or
 * `'idle'` when the selection described an empty search — the store was
 * updated and the in-flight fetches discarded instead of loading.
 */
export type SearchApplyResult = ShowsFetchResult | { status: 'idle' };

/**
 * The outcome of a genres-fetch Task run, returned to the caller.
 * `'aborted'` means the request was superseded or cancelled and stored
 * nothing; `'error'` carries the message the request layer reported.
 */
export type GenresFetchResult =
  | { status: 'success'; genres: string[] }
  | { status: 'error'; message: string }
  | { status: 'aborted' };

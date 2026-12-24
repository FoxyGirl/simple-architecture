import type { SearchPage } from '~/types/show';

import type { STATUS } from '~/constants';

// The request shape belongs to the shared URL codec that produces it; it is
// re-exported here for the page's own consumers (presenters and tasks).
export type { SearchRequest } from '~/utils/search-state/types';

/**
 * The page presentation status: the four visual states. A Task-level outcome
 * such as `'aborted'` never reaches the page as a status.
 */
export type SearchStatus =
  | typeof STATUS.IDLE
  | typeof STATUS.LOADING
  | typeof STATUS.SUCCESS
  | typeof STATUS.ERROR;

/**
 * The outcome of a shows-fetch Task run, returned to the caller. `'aborted'`
 * means the request was superseded or cancelled and stored nothing;
 * `'error'` carries the message the request layer reported.
 */
export type ShowsFetchResult =
  | { status: typeof STATUS.SUCCESS; page: SearchPage }
  | { status: typeof STATUS.ERROR; message: string }
  | { status: typeof STATUS.ABORTED };

/**
 * The outcome of an `applySearchState` run: the page fetch result, or
 * `'idle'` when the selection described an empty search — the store was
 * updated and the in-flight fetches discarded instead of loading.
 */
export type SearchApplyResult =
  ShowsFetchResult | { status: typeof STATUS.IDLE };

/**
 * The outcome of a genres-fetch Task run, returned to the caller.
 * `'aborted'` means the request was superseded or cancelled and stored
 * nothing; `'error'` carries the message the request layer reported.
 */
export type GenresFetchResult =
  | { status: typeof STATUS.SUCCESS; genres: string[] }
  | { status: typeof STATUS.ERROR; message: string }
  | { status: typeof STATUS.ABORTED };

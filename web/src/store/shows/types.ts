import type { SearchPage } from '~/types';
import type { SearchState } from '~/utils';

/**
 * The shows Entity state: the applied selection the URL describes — the
 * single source of truth for the HomePage view — and the last successful
 * search result stored verbatim. Request status and every other UI-related
 * concern stay in the Presenter, per `docs/architecture.md`.
 */
export type ShowsState = {
  /** URL-derived intent: the applied query, genre filter and requested page. */
  selection: SearchState;
  /** The backend envelope of the last successful run, stored verbatim. */
  result: SearchPage;
};

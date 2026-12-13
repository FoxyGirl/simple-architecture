import type { SearchPage } from '~/types/show';
import type { SearchState } from '~/utils/search-state/types';

/**
 * The shows Entity state: the applied selection — the single source of truth
 * for the HomePage view — the last successful search result stored verbatim
 * and the message of the last failed run. Loading flags and every other
 * UI-only concern stay in the Presenter, per `docs/architecture.md`.
 */
export type ShowsState = {
  /** The applied query, genre filter and requested page. */
  selection: SearchState;
  /** The backend envelope of the last successful run, stored verbatim. */
  result: SearchPage;
  /**
   * The genres of the applied query, stored verbatim. They depend only on
   * the search term, so only query-level runs replace this region — genre
   * and page selections never touch it.
   */
  genres: string[];
  /** The message of the last failed shows request; null while none failed. */
  error: string | null;
  /** The message of the last failed genres request; null while none failed. */
  genresError: string | null;
};

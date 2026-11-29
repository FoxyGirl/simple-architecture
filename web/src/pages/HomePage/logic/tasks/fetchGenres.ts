import { toErrorMessage } from '~/api/errors';
import { buildApiUrl, requestJson } from '~/api/request';
import { STATUS } from '~/constants';
import { store } from '~/store';
import { setShowsGenres, setShowsGenresError } from '~/store/shows';
import type { GenresResponse } from '~/types';

import type { GenresFetchResult } from '../../types';

const isAbortError = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  'name' in error &&
  error.name === 'AbortError';

/**
 * The newest run's controller — task-owned in-flight coordination, kept
 * out of Redux because it is not application data. A new query aborts the
 * previous genres request, exactly as the shows fetch does.
 */
let inFlight: AbortController | null = null;

/**
 * The genres-fetch Task: loads the genre list of a query through the request
 * layer and stores it in the Entity on success. Genres depend only on the
 * search term, so only query-level runs call this Task — genre and page
 * selections keep the stored list untouched. A failure stores its message in
 * the Entity's genres-error region as well, so any presenter can read it
 * through a selector; whether it becomes a panel, a toast or nothing stays
 * the caller's decision. The query arrives through the explicit argument;
 * the outcome is returned to the caller and never read back from the store.
 */
export const fetchGenres = async (
  query: string,
): Promise<GenresFetchResult> => {
  inFlight?.abort();

  const controller = new AbortController();
  inFlight = controller;
  store.dispatch(setShowsGenresError(null));

  try {
    const response = await requestJson<GenresResponse>(
      buildApiUrl('/api/search/genres', [['q', query]]),
      controller.signal,
    );

    // A response that arrives after its request was superseded must not
    // overwrite the newer data the next run already stored.
    if (controller.signal.aborted) {
      return { status: STATUS.ABORTED };
    }

    store.dispatch(setShowsGenres(response.genres));

    return { status: STATUS.SUCCESS, genres: response.genres };
  } catch (error) {
    if (isAbortError(error)) return { status: STATUS.ABORTED };

    const message = toErrorMessage(error);

    store.dispatch(setShowsGenresError(message));

    return { status: STATUS.ERROR, message };
  } finally {
    if (inFlight === controller) {
      inFlight = null;
    }
  }
};

/**
 * Aborts the current in-flight genres fetch (the idle / discard path); the
 * store keeps whatever the last successful run stored.
 */
export const abortGenresFetch = (): void => {
  inFlight?.abort();
  inFlight = null;
};

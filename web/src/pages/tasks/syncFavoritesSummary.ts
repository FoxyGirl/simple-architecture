import { toErrorMessage } from '~/api/errors';
import { buildApiUrl, requestJson } from '~/api/request';
import { STATUS } from '~/constants';
import type { FavoritesSummaryResult } from '~/pages/tasks/types';
import { store } from '~/store';
import { setFavoritesIds } from '~/store/favorites';
import type { FavoritesSummary } from '~/types';

/**
 * The read operation of this Task: the backend serves the current
 * `{ count, ids }` summary the hearts and the count button mirror.
 */
const fetchFavoritesCount = (): Promise<FavoritesSummary> =>
  requestJson<FavoritesSummary>(buildApiUrl('/api/favorites/count'));

/**
 * The favorites-summary Task: reads the current `{ count, ids }` summary
 * from the backend through the request layer and mirrors it into the
 * favorites Entity. It takes no arguments, never reads the store and only
 * mutates it through `store.dispatch`; the outcome is returned to the caller.
 */
export const syncFavoritesSummary =
  async (): Promise<FavoritesSummaryResult> => {
    try {
      const summary = await fetchFavoritesCount();

      store.dispatch(setFavoritesIds(summary));

      return { status: STATUS.SUCCESS, summary };
    } catch (error) {
      return { status: STATUS.ERROR, message: toErrorMessage(error) };
    }
  };

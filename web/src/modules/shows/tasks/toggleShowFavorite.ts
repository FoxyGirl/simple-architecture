import { trackFavoriteToggle } from '~/libs/analytics';
import { requestJson, toErrorMessage } from '~/libs/api';

import { store } from '~/store';
import { setFavoritesIds, setPendingToggleIds } from '~/store/favorites';

import { buildFavoritesSummary } from '~/modules/shows/utils/buildFavoritesSummary';
import { getIdsWith } from '~/modules/shows/utils/getIdsWith';
import { getIdsWithout } from '~/modules/shows/utils/getIdsWithout';
import type { FavoritesSummary, Show } from '~/types/show';
import type { FavoritesSummaryResult } from './types';

import { STATUS } from '~/constants';

/**
 * The write operations of this Task: the backend owns the favorites storage,
 * so add and remove answer with the updated `{ count, ids }` summary the
 * caller mirrors without refetching.
 */
const addFavoriteShow = (show: Show): Promise<FavoritesSummary> =>
  requestJson<FavoritesSummary>('/api/favorites', {
    method: 'POST',
    body: { show },
  });

const removeFavoriteShow = (id: number): Promise<FavoritesSummary> =>
  requestJson<FavoritesSummary>(`/api/favorites/${id}`, {
    method: 'DELETE',
  });

/**
 * The favorite-toggle Task, shared by the home-page cards and the
 * Favorites page. The toggle is optimistic: the Task first marks the write
 * pending with its target state, so the Entity overlay flips the hearts and
 * the count before the backend responds. A success stores the `{ count, ids }`
 * summary the response carries verbatim, then settles the mark; a failure
 * only settles it, which rolls the overlay back to the mirrored ids. The
 * current favorite state arrives through the explicit `isFavorite` argument;
 * the ids it mirrors and the pending marks it settles are read from the
 * store at the call moment, and the store is only mutated through
 * `store.dispatch`. The outcome is returned for the caller (toasts build on
 * it).
 */
export const toggleShowFavorite = async (
  show: Show,
  isFavorite: boolean,
): Promise<FavoritesSummaryResult> => {
  // The analytics stamp happens at the optimistic-toggle moment, so both
  // pages and both card layouts are covered by this single call site.
  trackFavoriteToggle(show, !isFavorite);

  const favoriteIds = store.getState().favorites.ids;
  const optimisticIds = isFavorite
    ? getIdsWithout({ ids: favoriteIds, id: show.id })
    : getIdsWith({ ids: favoriteIds, id: show.id });
  store.dispatch(setFavoritesIds(buildFavoritesSummary(optimisticIds)));

  const pendingToggleIds = store.getState().favorites.pendingToggleIds;
  store.dispatch(
    setPendingToggleIds(getIdsWith({ ids: pendingToggleIds, id: show.id })),
  );

  try {
    const summary = isFavorite
      ? await removeFavoriteShow(show.id)
      : await addFavoriteShow(show);

    // The backend owns the favorites storage: store its summary verbatim so a
    // response that disagrees with the optimistic ids wins.
    store.dispatch(setFavoritesIds(summary));

    return { status: STATUS.SUCCESS, summary };
  } catch (error) {
    store.dispatch(setFavoritesIds(buildFavoritesSummary(favoriteIds)));

    return { status: STATUS.ERROR, message: toErrorMessage(error) };
  } finally {
    const pendingToggleIds = store.getState().favorites.pendingToggleIds;
    store.dispatch(
      setPendingToggleIds(
        getIdsWithout({ ids: pendingToggleIds, id: show.id }),
      ),
    );
  }
};

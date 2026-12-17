import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import { FAVORITES_PATH, STATUS } from '~/constants';
import { syncFavoritesSummary } from '../../../tasks/syncFavoritesSummary';
import {
  selectFavoriteShows,
  selectFavoritesCount,
  selectFavoritesPage,
  selectFavoritesTotalCount,
} from '~/store/favorites';
import { notify } from '~/features/notification';
import { useBuyTicket } from '~/modules/shows/hooks/useBuyTicket';
import { toFavoritesParams } from '~/utils/favorites-state/toFavoritesParams';
import { pluralize } from '~/utils/pluralize';

import { RESULTS_PER_PAGE } from '../constants';

import { applyFavoritesPage } from './tasks/applyFavoritesPage';
import { initialGetFavorites } from './tasks/initialGetFavorites';
import { useSoftRemoval } from './useSoftRemoval';
import { getIsFavoritesListEmpty } from './utils/getIsFavoritesListEmpty';
import { getIsFavoritesVisible } from './utils/getIsFavoritesVisible';
import { getIsPaginationVisible } from './utils/getIsPaginationVisible';

export const useFavoritesPage = () => {
  const navigate = useNavigate();
  const onBuyTicket = useBuyTicket();

  const shows = useSelector(selectFavoriteShows);
  const favoritesCount = useSelector(selectFavoritesCount);
  const totalCount = useSelector(selectFavoritesTotalCount);
  const page = useSelector(selectFavoritesPage);
  const pageCount = Math.max(1, Math.ceil(totalCount / RESULTS_PER_PAGE));

  // URL reflection of the current page state: while the component is mounted,
  // any change to the selection updates the query string.
  // The address bar follows the state (store), but never the other way around.
  useEffect(() => {
    window.history.replaceState(
      null,
      '',
      `${FAVORITES_PATH}${toFavoritesParams({ page })}`,
    );
  }, [page]);

  const { isFavorite, isRemoved, toggleFavorite } = useSoftRemoval(shows || []);

  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const initFavorites = async () => {
      const [syncResult, result] = await Promise.all([
        syncFavoritesSummary(),
        initialGetFavorites(),
      ]);

      if (syncResult.status === STATUS.ERROR) {
        notify.error(syncResult.message);
      }

      if (result.status === STATUS.ERROR) {
        notify.error(`Getting favorites Error: ${result.message}`);
      }

      setIsLoading(false);
    };

    void initFavorites();
  }, []);

  const selectPage = useCallback(
    async (nextPage: number) => {
      if (page === nextPage) return;

      setIsLoading(true);
      const result = await applyFavoritesPage(nextPage);
      if (result.status === STATUS.ERROR) {
        notify.error(result.message);
      }
      setIsLoading(false);
    },
    [page],
  );

  const goToHome = () => {
    navigate('/');
  };

  const subHeadText =
    favoritesCount === 0
      ? 'Shows you mark with the heart button live here.'
      : `${favoritesCount} ${pluralize(favoritesCount, 'show')} saved to your list.`;

  const favoritesListState = {
    isLoading,
    showsCount: shows?.length ?? null,
  };
  const isEmptyFavoritesList = getIsFavoritesListEmpty(favoritesListState);
  const isPaginationVisible = getIsPaginationVisible(favoritesListState);
  const isFavoritesVisible = getIsFavoritesVisible(favoritesListState);

  return {
    shows: shows || [],
    page,
    pageCount,
    isLoading,
    subHeadText,
    isEmptyFavoritesList,
    isPaginationVisible,
    isFavoritesVisible,
    isFavorite,
    isRemoved,
    toggleFavorite,
    onBuyTicket,
    selectPage,
    goToHome,
  };
};

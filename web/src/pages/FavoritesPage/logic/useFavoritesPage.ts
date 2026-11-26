import { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';

import {
  selectFavoriteShows,
  selectFavoritesCount,
  selectFavoritesHasLoaded,
  selectFavoritesPage,
  selectFavoritesTotalCount,
} from '~/store/favorites';

import { pluralize, readFromHome } from '~/utils';
import { syncFavoritesSummary } from '~/pages/tasks/syncFavoritesSummary';

import { RESULTS_PER_PAGE } from '../constants';

import { applyFavoritesPage } from './tasks/applyFavoritesPage';
import { useSoftRemoval } from './useSoftRemoval';
import {
  useFavoritesUrlSync,
  useSyncFavoritesUrl,
} from './useFavoritesUrlSync';

/**
 * The Favorites page Presenter: the requested page lives in the Entity and
 * the URL mirrors it. `runPage` applies a page through the Task (dispatch +
 * load), keeping only `isLoading` locally while the Entity stores the page's
 * shows and backend total count. The subhead reads the live favorite count;
 * soft removal flips its marking optimistically and keeps removed cards
 * listed until the next fetch. Back to Home restores the remembered Home URL.
 */
export const useFavoritesPage = () => {
  const shows = useSelector(selectFavoriteShows);
  const favoritesCount = useSelector(selectFavoritesCount);
  const totalCount = useSelector(selectFavoritesTotalCount);
  const hasLoaded = useSelector(selectFavoritesHasLoaded);
  const page = useSelector(selectFavoritesPage);
  const navigate = useNavigate();
  const location = useLocation();
  const fromHome = readFromHome(location.state);
  const pageCount = Math.max(1, Math.ceil(totalCount / RESULTS_PER_PAGE));

  const syncUrl = useSyncFavoritesUrl();
  const { isFavorite, isRemoved, toggleFavorite } = useSoftRemoval(shows || []);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  // The page whose list the last run loaded; handlers and the URL
  // synchronization can call `runPage` freely, only a new page loads.
  const lastLoadedPageRef = useRef<number | null>(null);

  const runPage = useCallback((nextPage: number) => {
    if (lastLoadedPageRef.current === nextPage) return;

    lastLoadedPageRef.current = nextPage;
    setIsLoading(true);
    void applyFavoritesPage(nextPage).finally(() => setIsLoading(false));
  }, []);

  // The URL is secondary: it seeds the store on mount and on history
  // navigation; page interactions write it explicitly through `syncUrl`.
  useFavoritesUrlSync({ page, runPage });

  // A deep-linked page beyond the fetched total cannot stand once the first
  // fetch reveals it: the last valid page replaces it, list included.
  useEffect(() => {
    if (!hasLoaded || page <= pageCount) return;

    syncUrl(pageCount, 'replace');
    runPage(pageCount);
  }, [hasLoaded, page, pageCount, syncUrl, runPage]);

  useEffect(() => {
    void syncFavoritesSummary();
  }, []);

  const selectPage = (nextPage: number) => {
    syncUrl(nextPage, 'push');
    runPage(nextPage);
  };

  const goToHome = () => {
    navigate(fromHome ?? '/');
  };

  const subHeadText =
    favoritesCount === 0
      ? 'Shows you mark with the heart button live here.'
      : `${favoritesCount} ${pluralize(favoritesCount, 'show')} saved to your list.`;

  return {
    shows,
    page,
    pageCount,
    isLoading,
    subHeadText,
    isFavorite,
    isRemoved,
    toggleFavorite,
    selectPage,
    goToHome,
  };
};

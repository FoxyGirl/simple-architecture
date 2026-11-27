import { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import {
  selectFavoriteShows,
  selectFavoritesCount,
  selectFavoritesHasLoaded,
  selectFavoritesPage,
  selectFavoritesTotalCount,
} from '~/store/favorites';

import { pluralize } from '~/utils';
import { syncFavoritesSummary } from '~/pages/tasks/syncFavoritesSummary';

import { RESULTS_PER_PAGE } from '../constants';

import { applyFavoritesPage } from './tasks/applyFavoritesPage';
import { useSoftRemoval } from './useSoftRemoval';

/**
 * The Favorites page Presenter: the requested page lives in the Entity as the
 * single source of truth. `runPage` applies a page through the Task (dispatch
 * + load), keeping only `isLoading` locally while the Entity stores the
 * page's shows and backend total count. The subhead reads the live favorite
 * count; soft removal flips its marking optimistically and keeps removed
 * cards listed until the next fetch. Back to Home returns to the bare Home.
 */
export const useFavoritesPage = () => {
  const shows = useSelector(selectFavoriteShows);
  const favoritesCount = useSelector(selectFavoritesCount);
  const totalCount = useSelector(selectFavoritesTotalCount);
  const hasLoaded = useSelector(selectFavoritesHasLoaded);
  const page = useSelector(selectFavoritesPage);
  const navigate = useNavigate();
  const pageCount = Math.max(1, Math.ceil(totalCount / RESULTS_PER_PAGE));

  const { isFavorite, isRemoved, toggleFavorite } = useSoftRemoval(shows || []);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  // The page whose list the last run loaded; handlers and the mount
  // restoration can call `runPage` freely, only a new page loads.
  const lastLoadedPageRef = useRef<number | null>(null);

  const runPage = useCallback((nextPage: number) => {
    if (lastLoadedPageRef.current === nextPage) return;

    lastLoadedPageRef.current = nextPage;
    setIsLoading(true);
    void applyFavoritesPage(nextPage).finally(() => setIsLoading(false));
  }, []);

  // The store is the single source of truth: a mount runs the page the
  // Entity carries, read through a ref so the effect fires exactly once, for
  // the store state the page mounted with.
  const latestRef = useRef({ page, runPage });

  useEffect(() => {
    latestRef.current = { page, runPage };
  });

  useEffect(() => {
    const latest = latestRef.current;

    latest.runPage(latest.page);
  }, []);

  // A stored page beyond the fetched total cannot stand once the first fetch
  // reveals it: the last valid page replaces it, list included.
  useEffect(() => {
    if (!hasLoaded || page <= pageCount) return;

    runPage(pageCount);
  }, [hasLoaded, page, pageCount, runPage]);

  useEffect(() => {
    void syncFavoritesSummary();
  }, []);

  const selectPage = (nextPage: number) => {
    runPage(nextPage);
  };

  const goToHome = () => {
    navigate('/');
  };

  const subHeadText =
    favoritesCount === 0
      ? 'Shows you mark with the heart button live here.'
      : `${favoritesCount} ${pluralize(favoritesCount, 'show')} saved to your list.`;

  const isEmptyFavoritesList = !isLoading && shows?.length === 0;
  const isPaginationVisible = shows !== null && shows.length > 0;
  const isFavoritesVisible = shows !== null && !isLoading;

  return {
    shows,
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
    selectPage,
    goToHome,
  };
};

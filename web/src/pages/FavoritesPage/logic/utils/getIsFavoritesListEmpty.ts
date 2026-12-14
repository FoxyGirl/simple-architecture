import type { FavoritesListStateParams } from './types';

/**
 * Whether the favorites page renders its empty state: the initial load is
 * over and the Entity holds an empty page. An absent page (never loaded yet)
 * is not "empty" — the skeleton owns that branch.
 */
export const getIsFavoritesListEmpty = ({
  isLoading,
  showsCount,
}: FavoritesListStateParams): boolean => !isLoading && showsCount === 0;

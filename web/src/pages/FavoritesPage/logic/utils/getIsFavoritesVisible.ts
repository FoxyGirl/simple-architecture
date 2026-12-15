import type { FavoritesListStateParams } from './types';

/**
 * Whether the favorites list renders: a loaded page with no load in flight.
 * While a page switch reloads, the skeleton owns the branch instead.
 */
export const getIsFavoritesVisible = ({
  isLoading,
  showsCount,
}: FavoritesListStateParams): boolean => showsCount !== null && !isLoading;

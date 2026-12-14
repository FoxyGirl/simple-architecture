import type { FavoritesListStateParams } from './types';

/**
 * Whether the pagination control renders: a loaded page with at least one
 * favorite. An absent page renders nothing.
 */
export const getIsPaginationVisible = ({
  showsCount,
}: FavoritesListStateParams): boolean => showsCount !== null && showsCount > 0;

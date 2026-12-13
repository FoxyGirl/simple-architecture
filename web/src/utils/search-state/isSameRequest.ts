import type { SearchRequest } from './types';

/** Is the stored request the one this selection describes? */
export const isSameRequest = (
  current: SearchRequest | null,
  next: SearchRequest,
): boolean =>
  current !== null &&
  current.query === next.query &&
  current.genre === next.genre &&
  current.page === next.page;

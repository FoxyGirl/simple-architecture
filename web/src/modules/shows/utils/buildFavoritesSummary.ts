import type { FavoritesSummary } from '~/types/show';

/**
 * The `{ count, ids }` summary shape the favorites Entity stores — built
 * from a mirrored or optimistic id list without a backend round-trip.
 */
export const buildFavoritesSummary = (ids: number[]): FavoritesSummary => ({
  count: ids.length,
  ids,
});

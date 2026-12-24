import type { IdListParams } from './types';

/**
 * The id list with every occurrence of `id` removed — the remove side of the
 * favorites and soft-removal toggles; a list without the id passes through
 * as a fresh copy.
 */
export const getIdsWithout = ({ ids, id }: IdListParams): number[] =>
  ids.filter((entry) => entry !== id);

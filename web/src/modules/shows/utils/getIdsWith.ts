import type { IdListParams } from './types';

/**
 * The id list with `id` appended — the add side of the favorites and
 * soft-removal toggles, returning a fresh array for immutable state updates.
 */
export const getIdsWith = ({ ids, id }: IdListParams): number[] => [...ids, id];

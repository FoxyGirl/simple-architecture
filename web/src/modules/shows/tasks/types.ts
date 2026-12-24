import type { FavoritesSummary } from '~/types/show';

import type { STATUS } from '~/constants';

/**
 * The outcome of the favorites-summary Tasks, returned to the caller.
 * `'success'` carries the summary that was dispatched into the Entity;
 * `'error'` carries the message the request layer reported.
 */
export type FavoritesSummaryResult =
  | { status: typeof STATUS.SUCCESS; summary: FavoritesSummary }
  | { status: typeof STATUS.ERROR; message: string };

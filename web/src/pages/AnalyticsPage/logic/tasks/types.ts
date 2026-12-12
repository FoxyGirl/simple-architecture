import type { STATUS } from '~/constants';

/**
 * The outcome of both analytics viewer Tasks, returned to the AnalyticsPage
 * presenter: `'success'` means the backend answered and the Entity now holds
 * the served payload verbatim; `'error'` carries the normalized message the
 * presenter decides how to surface; `'aborted'` a run a newer one superseded,
 * which never touches the Entity.
 */
export type AnalyticsLoadResult =
  | { status: typeof STATUS.SUCCESS }
  | { status: typeof STATUS.ERROR; message: string }
  | { status: typeof STATUS.ABORTED };

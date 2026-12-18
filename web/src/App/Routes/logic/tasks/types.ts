import type { AuthSession } from '~/types/auth';

import type { STATUS } from '~/constants';

/**
 * The outcome of the boot-restore Task, returned to the App presenter.
 * `'success'` carries the session the backend answered (which was dispatched
 * verbatim); `'error'` carries the message of a 401 or network failure.
 */
export type RestoreSessionResult =
  | { status: typeof STATUS.SUCCESS; session: AuthSession }
  | { status: typeof STATUS.ERROR; message: string };

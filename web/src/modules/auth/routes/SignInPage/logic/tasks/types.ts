import type { AuthSession } from '~/types/auth';

import type { STATUS } from '~/constants';

/**
 * The outcome of the sign-in Task, returned to the page presenter.
 * `'success'` carries the session the backend answered (dispatched verbatim);
 * `'error'` carries the backend message the page renders inline.
 */
export type SignInResult =
  | { status: typeof STATUS.SUCCESS; session: AuthSession }
  | { status: typeof STATUS.ERROR; message: string };

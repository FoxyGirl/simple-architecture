import type { STATUS } from '~/constants';

/**
 * The outcome of the logout Task, returned to the account-bar presenter.
 * `'success'` means the backend ended the session and both Entities were
 * cleared; `'error'` carries the request layer's message.
 */
export type LogoutResult =
  | { status: typeof STATUS.SUCCESS }
  | { status: typeof STATUS.ERROR; message: string };

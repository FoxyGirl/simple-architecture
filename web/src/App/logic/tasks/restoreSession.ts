import { toErrorMessage } from '~/api/errors';
import { buildApiUrl, requestJson } from '~/api/request';
import { STATUS } from '~/constants';
import { store } from '~/store';
import { clearSession, setSession } from '~/store/session';
import { clearFavorites } from '~/store/favorites';
import type { AuthSession } from '~/types';

import type { RestoreSessionResult } from './types';

/** The read operation of this Task: resolve the current session cookie. */
const fetchSession = (): Promise<AuthSession> =>
  requestJson<AuthSession>(buildApiUrl('/api/auth/me'));

/**
 * The boot-restore Task: asks the backend who the current session cookie
 * belongs to and mirrors the answer into the session Entity. A 401 (signed
 * out) and any network failure both end in the signed-out state, and the
 * favorites mirror of a previous user is reset too. It takes no arguments,
 * never reads the store and only mutates it through `store.dispatch`; the
 * outcome is returned and never thrown.
 */
export const restoreSession = async (): Promise<RestoreSessionResult> => {
  try {
    const session = await fetchSession();

    store.dispatch(setSession(session));

    return { status: STATUS.SUCCESS, session };
  } catch (error) {
    store.dispatch(clearSession());
    store.dispatch(clearFavorites());

    return { status: STATUS.ERROR, message: toErrorMessage(error) };
  }
};

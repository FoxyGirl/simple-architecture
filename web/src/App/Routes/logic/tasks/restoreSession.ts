import { requestJson, toErrorMessage } from '~/libs/api';

import { store } from '~/store';
import { clearFavorites } from '~/store/favorites';
import { clearSession, setSession } from '~/store/session';
import { clearTicketPurchase } from '~/store/ticketPurchase';
import { clearTickets } from '~/store/tickets';

import type { AuthSession } from '~/types/auth';
import type { RestoreSessionResult } from './types';

import { STATUS } from '~/constants';

/** The read operation of this Task: resolve the current session cookie. */
const fetchSession = (): Promise<AuthSession> =>
  requestJson<AuthSession>('/api/auth/me');

/**
 * The boot-restore Task: asks the backend who the current session cookie
 * belongs to and mirrors the answer into the session Entity. A 401 (signed
 * out) and any network failure both end in the signed-out state, and the
 * favorites and ticket mirrors of a previous user are reset too. It takes no
 * arguments, never reads the store and only mutates it through
 * `store.dispatch`; the outcome is returned and never thrown.
 */
export const restoreSession = async (): Promise<RestoreSessionResult> => {
  try {
    const session = await fetchSession();

    store.dispatch(setSession(session));

    return { status: STATUS.SUCCESS, session };
  } catch (error) {
    store.dispatch(clearSession());
    store.dispatch(clearFavorites());
    store.dispatch(clearTickets());
    store.dispatch(clearTicketPurchase());

    return { status: STATUS.ERROR, message: toErrorMessage(error) };
  }
};

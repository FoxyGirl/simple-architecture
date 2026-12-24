import { requestJson, toErrorMessage } from '~/libs/api';

import { store } from '~/store';
import { clearFavorites } from '~/store/favorites';
import { clearSession } from '~/store/session';
import { clearTicketPurchase } from '~/store/ticketPurchase';
import { clearTickets } from '~/store/tickets';

import type { AuthSession } from '~/types/auth';
import type { LogoutResult } from './types';

import { STATUS } from '~/constants';

/** The write operation of this Task: end the session on the backend. */
const endSession = (): Promise<AuthSession> =>
  requestJson<AuthSession>('/api/auth/logout', {
    method: 'POST',
  });

/**
 * The logout Task: ends the backend session, which also clears the browser's
 * session cookie. Only a success clears the session Entity, the favorites
 * mirror and the ticket data — a failed logout must not pretend the user
 * signed out. It only mutates the store through `store.dispatch` and returns
 * the outcome.
 */
export const logout = async (): Promise<LogoutResult> => {
  try {
    await endSession();

    store.dispatch(clearSession());
    store.dispatch(clearFavorites());
    store.dispatch(clearTickets());
    store.dispatch(clearTicketPurchase());

    return { status: STATUS.SUCCESS };
  } catch (error) {
    return { status: STATUS.ERROR, message: toErrorMessage(error) };
  }
};

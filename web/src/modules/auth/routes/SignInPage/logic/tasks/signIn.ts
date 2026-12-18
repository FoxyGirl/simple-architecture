import { requestJson, toErrorMessage } from '~/libs/api';

import { store } from '~/store';
import { clearFavorites } from '~/store/favorites';
import { setSession } from '~/store/session';
import { clearTickets } from '~/store/tickets';

import type { AuthSession } from '~/types/auth';
import type { SignInResult } from './types';

import { STATUS } from '~/constants';

/** The write operation of this Task: start a session for the address. */
const login = (email: string): Promise<AuthSession> =>
  requestJson<AuthSession>('/api/auth/login', {
    method: 'POST',
    body: { email: email.trim() },
  });

/**
 * The sign-in Task: submits the email to the backend, which starts the
 * session and issues the HttpOnly cookie the browser attaches itself. A
 * success clears the favorites and ticket-list mirrors of any previous user
 * and stores the returned session verbatim; the purchase draft is kept,
 * because the signed-out Buy Ticket flow starts it before the `/login`
 * detour and resumes the same wizard after sign-in. A rejected login leaves
 * every Entity unchanged so the page can report the backend message. It only
 * mutates the store through `store.dispatch` and returns the discriminated
 * outcome.
 */
export const signIn = async (email: string): Promise<SignInResult> => {
  try {
    const session = await login(email);

    store.dispatch(clearFavorites());
    store.dispatch(clearTickets());
    store.dispatch(setSession(session));

    return { status: STATUS.SUCCESS, session };
  } catch (error) {
    return { status: STATUS.ERROR, message: toErrorMessage(error) };
  }
};

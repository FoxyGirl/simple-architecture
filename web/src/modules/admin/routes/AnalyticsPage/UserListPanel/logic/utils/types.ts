import type { RequestState } from '~/utils/request-state/types';

/**
 * The input of the UserListPanel's list-state helpers: the users request's
 * loading and error flags plus how many identities that fetch returned.
 */
export type UserListStateParams = RequestState & {
  usersCount: number;
};

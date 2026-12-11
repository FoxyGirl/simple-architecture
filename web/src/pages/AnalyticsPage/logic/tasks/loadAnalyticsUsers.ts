import { requestJson, toErrorMessage } from '~/libs/api';
import { STATUS } from '~/constants';
import { store } from '~/store';
import { setAnalyticsUsers, setAnalyticsUsersStatus } from '~/store/analytics';
import type { AnalyticsUserSummary } from '~/types/analytics';

import type { AnalyticsLoadResult } from './types';

const isAbortError = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  'name' in error &&
  error.name === 'AbortError';

/** The read operation of this Task: the viewer's identity list. */
const requestUsers = (signal: AbortSignal): Promise<AnalyticsUserSummary[]> =>
  requestJson<AnalyticsUserSummary[]>('/api/analytics/users', { signal });

/**
 * The newest run's controller — task-owned in-flight coordination, kept
 * out of Redux because it is not application data. A new run aborts the
 * previous request, so a superseded list can never reach the Entity.
 */
let inFlight: AbortController | null = null;

/**
 * The analytics identity-list Task: fetches the users and anonymous visitors
 * that collected events and stores the backend payload verbatim in the
 * analytics Entity, marking the users region loading up front and settled on
 * every outcome. A failure leaves the stored list untouched so a later retry
 * starts from the last good one.
 */
export const loadAnalyticsUsers = async (): Promise<AnalyticsLoadResult> => {
  inFlight?.abort();

  const controller = new AbortController();
  inFlight = controller;

  store.dispatch(setAnalyticsUsersStatus(STATUS.LOADING));

  try {
    const users = await requestUsers(controller.signal);

    // A response that arrives after its request was superseded must not
    // overwrite the newer data the next run already stored.
    if (controller.signal.aborted) {
      return { status: STATUS.ABORTED };
    }

    store.dispatch(setAnalyticsUsers(users));

    return { status: STATUS.SUCCESS };
  } catch (error) {
    if (isAbortError(error)) {
      return { status: STATUS.ABORTED };
    }

    store.dispatch(setAnalyticsUsersStatus(STATUS.ERROR));

    return { status: STATUS.ERROR, message: toErrorMessage(error) };
  } finally {
    if (inFlight === controller) inFlight = null;
  }
};

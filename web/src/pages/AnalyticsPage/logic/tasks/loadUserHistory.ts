import { requestJson, toErrorMessage } from '~/libs/api';
import { STATUS } from '~/constants';
import { store } from '~/store';
import {
  setAnalyticsEvents,
  setAnalyticsEventsStatus,
  setAnalyticsSelection,
} from '~/store/analytics';
import type { AnalyticsEvent } from '~/types/analytics';

import type { AnalyticsLoadResult } from './types';

const isAbortError = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  'name' in error &&
  error.name === 'AbortError';

/** The read operation of this Task: one identity's ascending history. */
const requestHistory = (
  userId: string,
  signal: AbortSignal,
): Promise<AnalyticsEvent[]> =>
  requestJson<AnalyticsEvent[]>(
    `/api/analytics/users/${encodeURIComponent(userId)}/events`,
    { signal },
  );

/**
 * The newest run's controller — task-owned in-flight coordination, kept
 * out of Redux because it is not application data. Selecting another identity
 * aborts the previous history request, so a superseded history can never
 * reach the Entity.
 */
let inFlight: AbortController | null = null;

/**
 * The analytics history Task: applies the selected identity — resetting the
 * history region so the previous identity's events can never render — then
 * fetches that identity's ascending history and stores the backend payload
 * verbatim. A failure leaves the region empty and errored; an aborted run
 * leaves the applied selection in place.
 */
export const loadUserHistory = async (
  userId: string,
): Promise<AnalyticsLoadResult> => {
  inFlight?.abort();

  const controller = new AbortController();
  inFlight = controller;

  store.dispatch(setAnalyticsSelection(userId));
  store.dispatch(setAnalyticsEventsStatus(STATUS.LOADING));

  try {
    const events = await requestHistory(userId, controller.signal);

    // A response that arrives after its request was superseded must not
    // overwrite the newer history the next run already stored.
    if (controller.signal.aborted) {
      return { status: STATUS.ABORTED };
    }

    store.dispatch(setAnalyticsEvents(events));

    return { status: STATUS.SUCCESS };
  } catch (error) {
    if (isAbortError(error)) {
      return { status: STATUS.ABORTED };
    }

    store.dispatch(setAnalyticsEventsStatus(STATUS.ERROR));

    return { status: STATUS.ERROR, message: toErrorMessage(error) };
  } finally {
    if (inFlight === controller) inFlight = null;
  }
};

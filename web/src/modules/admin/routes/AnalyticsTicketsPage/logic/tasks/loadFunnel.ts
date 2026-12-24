import { requestJson, toErrorMessage } from '~/libs/api';

import { store } from '~/store';
import {
  setAnalyticsFunnel,
  setAnalyticsFunnelStatus,
} from '~/store/analytics';

import type { AnalyticsLoadResult } from '~/modules/admin/tasks/types';

import type { TicketFunnel } from '~/types/analytics';
import { isAbortError } from '~/utils/isAbortError';

import { STATUS } from '~/constants';

/** The read operation of this Task: the ticket purchase funnel aggregate. */
const requestFunnel = (signal: AbortSignal): Promise<TicketFunnel> =>
  requestJson<TicketFunnel>('/api/analytics/funnel', { signal });

/**
 * The newest run's controller — task-owned in-flight coordination, kept out
 * of Redux because it is not application data. A new run aborts the previous
 * request, so a superseded funnel can never reach the Entity.
 */
let inFlight: AbortController | null = null;

/**
 * The tickets analytics funnel Task: fetches the backend aggregate and stores
 * it verbatim in the analytics Entity, marking the funnel region loading up
 * front and settled on every outcome. A failure leaves the stored funnel
 * untouched so a later retry starts from the last good one.
 */
export const loadFunnel = async (): Promise<AnalyticsLoadResult> => {
  inFlight?.abort();

  const controller = new AbortController();
  inFlight = controller;

  store.dispatch(setAnalyticsFunnelStatus(STATUS.LOADING));

  try {
    const funnel = await requestFunnel(controller.signal);

    // A response that arrives after its request was superseded must not
    // overwrite the newer data the next run already stored.
    if (controller.signal.aborted) {
      return { status: STATUS.ABORTED };
    }

    store.dispatch(setAnalyticsFunnel(funnel));

    return { status: STATUS.SUCCESS };
  } catch (error) {
    if (isAbortError(error)) {
      return { status: STATUS.ABORTED };
    }

    store.dispatch(setAnalyticsFunnelStatus(STATUS.ERROR));

    return { status: STATUS.ERROR, message: toErrorMessage(error) };
  } finally {
    if (inFlight === controller) inFlight = null;
  }
};

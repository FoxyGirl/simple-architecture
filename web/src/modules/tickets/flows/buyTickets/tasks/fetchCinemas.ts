import { requestJson, toErrorMessage } from '~/libs/api';

import { store } from '~/store';
import { setCinemas, setCinemasError } from '~/store/ticketPurchase';

import type { CinemasResponse } from '~/types/tickets';
import type { CinemasFetchResult } from './types';

import { STATUS } from '~/constants';

/** The catalog read of this Task: the backend owns the hardcoded halls, so
 * the request carries nothing. */
const requestCinemas = (): Promise<CinemasResponse> =>
  requestJson<CinemasResponse>('/api/cinemas');

/**
 * The hall-list fetch Task: reads the cinema catalog through the request
 * layer and stores it in the Entity on success. A failure stores its message
 * in the Entity's error region as well, so any presenter can read it through
 * a selector; whether it becomes a panel, a toast or nothing stays the
 * caller's decision. The outcome is returned and never read back from the
 * store.
 */
export const fetchCinemas = async (): Promise<CinemasFetchResult> => {
  store.dispatch(setCinemasError(null));

  try {
    const { cinemas } = await requestCinemas();

    store.dispatch(setCinemas(cinemas));

    return { status: STATUS.SUCCESS, cinemas };
  } catch (error) {
    const message = toErrorMessage(error);

    store.dispatch(setCinemasError(message));

    return { status: STATUS.ERROR, message };
  }
};

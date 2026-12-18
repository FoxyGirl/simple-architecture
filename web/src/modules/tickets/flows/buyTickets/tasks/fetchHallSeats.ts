import { requestJson, toErrorMessage } from '~/libs/api';

import { store } from '~/store';
import { setSeatMap, setSeatMapError } from '~/store/ticketPurchase';

import type { SeatMap } from '~/types/tickets';
import type { SeatMapFetchResult } from './types';

import { STATUS } from '~/constants';

/** The seat-map read of this Task: the backend owns the hardcoded
 * availability, so the request only names the hall. */
const requestSeatMap = (hallId: string): Promise<SeatMap> =>
  requestJson<SeatMap>(`/api/cinemas/${hallId}/seats`);

/**
 * The seat-map fetch Task: reads one hall's seats through the request layer
 * and caches them in the Entity under the hall id on success, so walking
 * back into the seat step never refetches. A failure stores its message in
 * the Entity's error region; whether it becomes a panel, a toast or nothing
 * stays the caller's decision. The hall arrives through the explicit
 * argument; the outcome is returned and never read back from the store.
 */
export const fetchHallSeats = async (
  hallId: string,
): Promise<SeatMapFetchResult> => {
  store.dispatch(setSeatMapError(null));

  try {
    const seatMap = await requestSeatMap(hallId);

    store.dispatch(setSeatMap(seatMap));

    return { status: STATUS.SUCCESS, hallId, seats: seatMap.seats };
  } catch (error) {
    const message = toErrorMessage(error);

    store.dispatch(setSeatMapError(message));

    return { status: STATUS.ERROR, message };
  }
};

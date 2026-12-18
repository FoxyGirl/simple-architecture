import { requestJson, toErrorMessage } from '~/libs/api';

import { store } from '~/store';
import { setTickets, setTicketsError } from '~/store/tickets';

import type { TicketsList } from '~/types/tickets';
import type { MyTicketsFetchResult } from './types';

import { STATUS } from '~/constants';

/** The list read of this Task: the backend owns the purchases and answers
 * only the session email's own, so the request carries nothing. */
const requestMyTickets = (): Promise<TicketsList> =>
  requestJson<TicketsList>('/api/tickets');

/**
 * The My Tickets fetch Task: reads the signed-in user's purchases through
 * the request layer and stores the list verbatim in the Entity on success.
 * A failure stores its message in the Entity's error region; whether it
 * becomes a panel, a toast or nothing stays the caller's decision. The
 * outcome is returned and never read back from the store.
 */
export const fetchMyTickets = async (): Promise<MyTicketsFetchResult> => {
  store.dispatch(setTicketsError(null));

  try {
    const { tickets } = await requestMyTickets();

    store.dispatch(setTickets(tickets));

    return { status: STATUS.SUCCESS, tickets };
  } catch (error) {
    const message = toErrorMessage(error);

    store.dispatch(setTicketsError(message));

    return { status: STATUS.ERROR, message };
  }
};

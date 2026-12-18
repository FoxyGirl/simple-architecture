import { requestJson, toErrorMessage } from '~/libs/api';

import { store } from '~/store';
import { appendTicket } from '~/store/tickets';

import type { Show } from '~/types/show';
import type { SeatRef, Ticket } from '~/types/tickets';
import type { TicketPurchaseResult } from './types';

import { STATUS } from '~/constants';

/** The purchase write of this Task: the backend owns the ticket storage, so
 * the request carries the whole draft and the response is the stored
 * ticket. */
export type PurchaseRequest = {
  show: Show;
  hallId: string;
  showtimeId: string;
  seats: SeatRef[];
};

const requestPurchase = (input: PurchaseRequest): Promise<Ticket> =>
  requestJson<Ticket>('/api/tickets', { method: 'POST', body: input });

/**
 * The purchase Task: sends the completed draft to the backend and stores the
 * created ticket it answers into the My Tickets mirror, so the list shows
 * the purchase before its next refetch settles. The draft arrives through
 * the explicit argument — the Task never reads it from the store. A failure
 * stores nothing and reports the backend message; whether it becomes a toast
 * or a panel stays the caller's decision.
 */
export const purchaseTicket = async (
  input: PurchaseRequest,
): Promise<TicketPurchaseResult> => {
  try {
    const ticket = await requestPurchase(input);

    store.dispatch(appendTicket(ticket));

    return { status: STATUS.SUCCESS, ticket };
  } catch (error) {
    return { status: STATUS.ERROR, message: toErrorMessage(error) };
  }
};

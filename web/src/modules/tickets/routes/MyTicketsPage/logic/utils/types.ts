import type { RequestState } from '~/utils/request-state/types';

/** The My Tickets list state: the request flags and the prepared card count. */
export type TicketsListStateParams = RequestState & {
  ticketsCount: number;
};

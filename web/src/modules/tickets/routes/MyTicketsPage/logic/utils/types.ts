import type { RequestState } from '~/utils/request-state/types';

/** The My Tickets list state: the request flags and the prepared card count. */
export type TicketsListStateParams = RequestState & {
  ticketsCount: number;
};

/** The past-visit rule inputs: the showtime start and the clock to compare it against. */
export type PastVisitParams = {
  startsAt: string;
  now: number;
};

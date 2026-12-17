import { isReady } from '~/utils/request-state/isReady';

import type { TicketsListStateParams } from './types';

/**
 * Whether My Tickets renders its empty state: the request settled without an
 * error and the Entity holds no purchases. A pending or failed request is
 * never "empty" — the status and error panels own those branches.
 */
export const getIsEmptyTickets = ({
  isLoading,
  isError,
  ticketsCount,
}: TicketsListStateParams): boolean =>
  isReady({ isLoading, isError }) && ticketsCount === 0;

import type { TicketFunnel, FunnelStageCount } from '~/types/analytics';
import type { RequestState } from '~/utils/request-state/types';

/** The stage rows a funnel aggregate contributes to the prepared rows. */
export type FunnelRowsParams = {
  stages: FunnelStageCount[];
};

/** The request state and loaded aggregate shared by the funnel flags. */
export type FunnelStateParams = RequestState & {
  funnel: TicketFunnel | null;
};

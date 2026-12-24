import type {
  FunnelStageCount,
  FunnelStopReason,
  TicketFunnel,
} from '~/types/analytics';
import type { RequestState } from '~/utils/request-state/types';
import type { FunnelRow } from '../../types';

/** The stage rows a funnel aggregate contributes to the prepared rows. */
export type FunnelRowsParams = {
  stages: FunnelStageCount[];
};

/** The stop entries and the prepared stage rows the side list joins. */
export type StoppedRowsParams = {
  stoppedAt: FunnelStopReason[];
  stageRows: FunnelRow[];
};

/** The request state and loaded aggregate shared by the funnel flags. */
export type FunnelStateParams = RequestState & {
  funnel: TicketFunnel | null;
};

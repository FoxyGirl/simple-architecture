import type { FunnelStage } from './types';

import { FUNNEL_STAGE } from './constants';

// The stage mapping of the ticket funnel (PRD 020): the ordered wire stages
// and the ticket event that reaches each one. The flow start and the
// purchase error are handled separately — they open and resolve an attempt.

export const FLOW_START_EVENT = 'ticket_flow_start';
export const PURCHASE_ERROR_EVENT = 'ticket_purchase_error';

export const FUNNEL_STAGE_ORDER: readonly FunnelStage[] = [
  FUNNEL_STAGE.FLOW_START,
  FUNNEL_STAGE.HALL_SELECT,
  FUNNEL_STAGE.SHOWTIME_SELECT,
  FUNNEL_STAGE.SEAT_SELECT,
  FUNNEL_STAGE.SUMMARY_OPEN,
  FUNNEL_STAGE.PURCHASED,
];

export const FUNNEL_STAGE_BY_EVENT: Record<string, FunnelStage> = {
  ticket_hall_select: FUNNEL_STAGE.HALL_SELECT,
  ticket_showtime_select: FUNNEL_STAGE.SHOWTIME_SELECT,
  ticket_seat_select: FUNNEL_STAGE.SEAT_SELECT,
  ticket_summary_open: FUNNEL_STAGE.SUMMARY_OPEN,
  ticket_purchased: FUNNEL_STAGE.PURCHASED,
};

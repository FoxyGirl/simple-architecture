import { getBuyTicketStepPath } from '~/utils/buy-ticket-state/getBuyTicketStepPath';

import type { BuyTicketStep } from '~/constants';
import { FLOW_STEPS } from '~/modules/tickets/flows/buyTickets/constants';

type AdjacentFlowStepPathParams = {
  showId: number | null;
  step: BuyTicketStep;
  offset: -1 | 1;
};

/**
 * The path of the step next to the current one in flow order: `-1` walks
 * Back, `1` walks Next. Without a draft show (the shell is redirecting home)
 * or beyond the first/last step there is no path to prepare.
 */
export const getAdjacentFlowStepPath = ({
  showId,
  step,
  offset,
}: AdjacentFlowStepPathParams): string | null => {
  const targetStep = FLOW_STEPS[FLOW_STEPS.indexOf(step) + offset];

  if (showId === null || targetStep === undefined) return null;

  return getBuyTicketStepPath(showId, targetStep);
};

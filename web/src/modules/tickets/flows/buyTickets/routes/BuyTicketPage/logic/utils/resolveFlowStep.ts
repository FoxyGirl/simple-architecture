import { BUY_TICKET_STEP } from '~/constants';
import { FLOW_STEPS } from '~/modules/tickets/flows/buyTickets/constants';

import type { BuyTicketStep } from '~/constants';

/**
 * Resolves the flow step a pathname names: the route segment is the step
 * vocabulary's value, so the shell can label the page and the rail from the
 * mounted route. The flow root (the index redirect) falls back to the first
 * step.
 */
export const resolveFlowStep = (pathname: string): BuyTicketStep => {
  const segment = pathname.split('/').pop();

  return FLOW_STEPS.find((step) => step === segment) ?? BUY_TICKET_STEP.HALL;
};

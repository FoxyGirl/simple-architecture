import { BUY_TICKET_STEP } from '~/constants';
import { WIZARD_STEPS } from '~/modules/tickets/constants';

import type { BuyTicketStep } from '~/constants';

/**
 * Resolves the wizard step a pathname names: the route segment is the step
 * vocabulary's value, so the shell can label the page and the rail from the
 * mounted route. The wizard root (the index redirect) falls back to the
 * first step.
 */
export const resolveWizardStep = (pathname: string): BuyTicketStep => {
  const segment = pathname.split('/').pop();

  return WIZARD_STEPS.find((step) => step === segment) ?? BUY_TICKET_STEP.HALL;
};

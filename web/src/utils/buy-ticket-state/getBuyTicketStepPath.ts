import { BUY_TICKET_PATH, type BuyTicketStep } from '~/constants';

/**
 * The wizard path of one step for the show: the route the page presenters
 * navigate to and the step guards redirect within. Both modules that touch
 * the wizard share this builder instead of hardcoding the segments.
 */
export const getBuyTicketStepPath = (
  showId: number,
  step: BuyTicketStep,
): string => `${BUY_TICKET_PATH}/${showId}/${step}`;

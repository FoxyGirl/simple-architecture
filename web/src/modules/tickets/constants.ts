import { BUY_TICKET_STEP, type BuyTicketStep } from '~/constants';

/** The wizard's step order; the step indicator and the meta overline use it. */
export const WIZARD_STEPS: readonly BuyTicketStep[] = [
  BUY_TICKET_STEP.HALL,
  BUY_TICKET_STEP.SHOWTIME,
  BUY_TICKET_STEP.SEAT,
  BUY_TICKET_STEP.SUMMARY,
];

/** The short label each step shows in the indicator. */
export const WIZARD_STEP_LABEL: Record<BuyTicketStep, string> = {
  [BUY_TICKET_STEP.HALL]: 'Hall',
  [BUY_TICKET_STEP.SHOWTIME]: 'Showtime',
  [BUY_TICKET_STEP.SEAT]: 'Seat',
  [BUY_TICKET_STEP.SUMMARY]: 'Summary',
};

/** The page title each step shows under the purchase overline. */
export const WIZARD_STEP_TITLE: Record<BuyTicketStep, string> = {
  [BUY_TICKET_STEP.HALL]: 'Choose a hall',
  [BUY_TICKET_STEP.SHOWTIME]: 'Pick a showtime',
  [BUY_TICKET_STEP.SEAT]: 'Select your seat',
  [BUY_TICKET_STEP.SUMMARY]: 'Review and confirm',
};

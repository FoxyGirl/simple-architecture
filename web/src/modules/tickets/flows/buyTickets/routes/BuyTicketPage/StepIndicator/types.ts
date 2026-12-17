import type { BuyTicketStep } from '~/constants';

/** One step-indicator item prepared for the View: its state and its place in
 * the connector chain. */
export type StepIndicatorItem = {
  id: BuyTicketStep;
  label: string;
  numberLabel: string;
  isDone: boolean;
  isCurrent: boolean;
  isDisabled: boolean;
  hasConnector: boolean;
  isConnectorDone: boolean;
};

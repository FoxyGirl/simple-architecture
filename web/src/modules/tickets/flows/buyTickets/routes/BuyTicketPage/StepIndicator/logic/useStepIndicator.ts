import type { BuyTicketStep } from '~/constants';
import {
  FLOW_STEPS,
  FLOW_STEP_LABEL,
} from '~/modules/tickets/flows/buyTickets/constants';

import type { StepIndicatorItem } from '../types';

type StepIndicatorParams = {
  currentStep: BuyTicketStep;
};

/**
 * The step-indicator presenter: turns the ordered step vocabulary and the
 * current step into the prepared items the View maps — done, current, the
 * upcoming steps and each connector's filled state.
 */
export const useStepIndicator = ({
  currentStep,
}: StepIndicatorParams): StepIndicatorItem[] => {
  const currentIndex = FLOW_STEPS.indexOf(currentStep);

  return FLOW_STEPS.map((step, index) => ({
    id: step,
    label: FLOW_STEP_LABEL[step],
    numberLabel: String(index + 1),
    isDone: index < currentIndex,
    isCurrent: index === currentIndex,
    hasConnector: index > 0,
    isConnectorDone: index <= currentIndex,
  }));
};

import type { BuyTicketStep } from '~/constants';
import {
  FLOW_STEPS,
  FLOW_STEP_LABEL,
} from '~/modules/tickets/flows/buyTickets/constants';

import { getIsStepDisabled } from './utils/getIsStepDisabled';

import type { StepIndicatorItem } from '../types';

type StepIndicatorParams = {
  currentStep: BuyTicketStep;
  hasHall: boolean;
  hasShowtime: boolean;
  hasSeat: boolean;
};

/**
 * The step-indicator presenter: turns the ordered step vocabulary, the
 * current step and the draft's completed selections into the prepared items
 * the View maps — done, current, the upcoming steps, the locked steps after
 * the first incomplete one and each connector's filled state.
 */
export const useStepIndicator = ({
  currentStep,
  hasHall,
  hasShowtime,
  hasSeat,
}: StepIndicatorParams): StepIndicatorItem[] => {
  const currentIndex = FLOW_STEPS.indexOf(currentStep);

  return FLOW_STEPS.map((step, index) => ({
    id: step,
    label: FLOW_STEP_LABEL[step],
    numberLabel: String(index + 1),
    isDone: index < currentIndex,
    isCurrent: index === currentIndex,
    isDisabled: getIsStepDisabled({
      stepIndex: index,
      hasHall,
      hasShowtime,
      hasSeat,
    }),
    hasConnector: index > 0,
    isConnectorDone: index <= currentIndex,
  }));
};

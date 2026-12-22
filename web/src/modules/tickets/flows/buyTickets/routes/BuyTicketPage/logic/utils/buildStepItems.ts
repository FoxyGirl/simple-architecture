import type { StepIndicatorItem } from '../../StepIndicator/types';

import type { BuyTicketStep } from '~/constants';
import {
  FLOW_STEPS,
  FLOW_STEP_LABEL,
} from '~/modules/tickets/flows/buyTickets/constants';

import { getIsStepDisabled } from './getIsStepDisabled';

export type BuildStepItemsParams = {
  currentStep: BuyTicketStep;
  hasHall: boolean;
  hasShowtime: boolean;
  hasSeat: boolean;
};

/**
 * The ordered step-rail items: each step's index against the current one
 * drives its done/current state and the connector fills, while the draft's
 * completed selections lock every step after the first incomplete one.
 */
export const buildStepItems = ({
  currentStep,
  hasHall,
  hasShowtime,
  hasSeat,
}: BuildStepItemsParams): StepIndicatorItem[] => {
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

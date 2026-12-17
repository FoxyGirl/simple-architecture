import type { BuyTicketStep } from '~/constants';
import { WIZARD_STEPS, WIZARD_STEP_LABEL } from '~/modules/tickets/constants';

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
  const currentIndex = WIZARD_STEPS.indexOf(currentStep);

  return WIZARD_STEPS.map((step, index) => ({
    id: step,
    label: WIZARD_STEP_LABEL[step],
    numberLabel: String(index + 1),
    isDone: index < currentIndex,
    isCurrent: index === currentIndex,
    hasConnector: index > 0,
    isConnectorDone: index <= currentIndex,
  }));
};

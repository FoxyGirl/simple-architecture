import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

import type { BuyTicketStep } from '~/constants';
import { FLOW_STEPS } from '~/modules/tickets/flows/buyTickets/constants';
import { getBuyTicketStepPath } from '~/utils/buy-ticket-state/getBuyTicketStepPath';

import { getIsStepDisabled } from '../StepIndicator/logic/utils/getIsStepDisabled';

import { getAdjacentFlowStepPath } from './utils/getAdjacentFlowStepPath';
import { getCanGoNext } from './utils/getCanGoNext';

type StepNavigationParams = {
  step: BuyTicketStep;
  showId: number | null;
  hasHall: boolean;
  hasShowtime: boolean;
  hasSeat: boolean;
};

/**
 * The flow shell's step navigation: the adjacent Back/Next paths of the
 * mounted step, the Next gate of its selection and the step-rail handler
 * that ignores the locked steps. The handlers no-op without a target path,
 * so the shell renders only the available direction.
 */
export const useStepNavigation = ({
  step,
  showId,
  hasHall,
  hasShowtime,
  hasSeat,
}: StepNavigationParams) => {
  const navigate = useNavigate();

  const backPath = getAdjacentFlowStepPath({ showId, step, offset: -1 });
  const nextPath = getAdjacentFlowStepPath({ showId, step, offset: 1 });
  const canGoNext = getCanGoNext({ step, hasHall, hasShowtime, hasSeat });

  const onBack = useCallback(() => {
    if (backPath === null) return;

    navigate(backPath);
  }, [backPath, navigate]);

  const onNext = useCallback(() => {
    if (nextPath === null || !canGoNext) return;

    navigate(nextPath);
  }, [canGoNext, navigate, nextPath]);

  const onSelectStep = useCallback(
    (targetStep: BuyTicketStep) => {
      if (showId === null) return;

      const isTargetLocked = getIsStepDisabled({
        stepIndex: FLOW_STEPS.indexOf(targetStep),
        hasHall,
        hasShowtime,
        hasSeat,
      });

      if (!isTargetLocked) {
        navigate(getBuyTicketStepPath(showId, targetStep));
      }
    },
    [hasHall, hasSeat, hasShowtime, navigate, showId],
  );

  return { backPath, nextPath, canGoNext, onBack, onNext, onSelectStep };
};

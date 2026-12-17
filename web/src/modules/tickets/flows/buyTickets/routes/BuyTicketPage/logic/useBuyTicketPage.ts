import { useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';

import { useFeatureFlag } from '~/libs/featureFlags';
import { HOME_PATH, type BuyTicketStep, FEATURE_FLAG } from '~/constants';
import { FLOW_STEPS } from '~/modules/tickets/flows/buyTickets/constants';
import {
  selectPurchaseHall,
  selectPurchaseHallId,
  selectPurchaseSeats,
  selectPurchaseShow,
  selectPurchaseShowtime,
  selectPurchaseShowtimeId,
} from '~/store/ticketPurchase';
import { getBuyTicketStepPath } from '~/utils/buy-ticket-state/getBuyTicketStepPath';

import { getIsStepDisabled } from '../StepIndicator/logic/utils/getIsStepDisabled';

import { getAdjacentFlowStepPath } from './utils/getAdjacentFlowStepPath';
import { getCanGoNext } from './utils/getCanGoNext';
import { getFlowStepMeta } from './utils/getFlowStepMeta';
import { resolveFlowStep } from './utils/resolveFlowStep';

/**
 * The flow shell presenter: guards the draft show (a directly opened or
 * reloaded flow has no draft and returns home), resolves the mounted step
 * from the route, prepares the header meta and the Back/Next navigation.
 * The purchase draft itself lives in the store, so the shell survives the
 * navigation between the step routes.
 */
export const useBuyTicketPage = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const canBuyTicket = useFeatureFlag(FEATURE_FLAG.BUY_TICKET);

  const show = useSelector(selectPurchaseShow);
  const hall = useSelector(selectPurchaseHall);
  const showtime = useSelector(selectPurchaseShowtime);
  const hallId = useSelector(selectPurchaseHallId);
  const showtimeId = useSelector(selectPurchaseShowtimeId);
  const seats = useSelector(selectPurchaseSeats);

  const isDraftMissing = show === null;

  useEffect(() => {
    if (isDraftMissing || !canBuyTicket) {
      navigate(HOME_PATH, { replace: true });
    }
  }, [canBuyTicket, isDraftMissing, navigate]);

  const step = resolveFlowStep(pathname);
  const { overline, title, subhead } = getFlowStepMeta({
    step,
    show,
    hall,
    showtime,
    selectedSeats: seats,
  });

  const showId = show?.id ?? null;
  const backPath = getAdjacentFlowStepPath({ showId, step, offset: -1 });
  const nextPath = getAdjacentFlowStepPath({ showId, step, offset: 1 });
  const hasHall = hallId !== null;
  const hasShowtime = showtimeId !== null;
  const hasSeat = seats.length > 0;
  const canGoNext = getCanGoNext({
    step,
    hasHall,
    hasShowtime,
    hasSeat,
  });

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

      if (!isTargetLocked) navigate(getBuyTicketStepPath(showId, targetStep));
    },
    [hasHall, hasSeat, hasShowtime, navigate, showId],
  );

  return {
    isDraftMissing,
    step,
    overline,
    title,
    subhead,
    backPath,
    nextPath,
    canGoNext,
    hasHall,
    hasShowtime,
    hasSeat,
    onBack,
    onNext,
    onSelectStep,
  };
};

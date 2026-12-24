import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';

import {
  selectPurchaseHall,
  selectPurchaseHallId,
  selectPurchaseSeats,
  selectPurchaseShow,
  selectPurchaseShowtime,
  selectPurchaseShowtimeId,
} from '~/store/ticketPurchase';

import { buildStepItems } from './utils/buildStepItems';
import { getFlowStepMeta } from './utils/getFlowStepMeta';
import { resolveFlowStep } from './utils/resolveFlowStep';

import { useFlowGuard } from './useFlowGuard';
import { useStepNavigation } from './useStepNavigation';

/**
 * The flow shell presenter: guards the draft show and the flow flag through
 * `useFlowGuard`, resolves the mounted step from the route, prepares the
 * header meta and the step-rail items, and delegates the Back/Next and
 * step-rail navigation to `useStepNavigation`. The purchase draft itself
 * lives in the store, so the shell survives the navigation between the step
 * routes.
 */
export const useBuyTicketPage = () => {
  const { pathname } = useLocation();

  const show = useSelector(selectPurchaseShow);
  const hall = useSelector(selectPurchaseHall);
  const showtime = useSelector(selectPurchaseShowtime);
  const hallId = useSelector(selectPurchaseHallId);
  const showtimeId = useSelector(selectPurchaseShowtimeId);
  const seats = useSelector(selectPurchaseSeats);

  const isDraftMissing = show === null;

  useFlowGuard(isDraftMissing);

  const step = resolveFlowStep(pathname);
  const { overline, title, subhead } = getFlowStepMeta({
    step,
    show,
    hall,
    showtime,
    selectedSeats: seats,
  });

  const showId = show?.id ?? null;
  const hasHall = hallId !== null;
  const hasShowtime = showtimeId !== null;
  const hasSeat = seats.length > 0;

  const { backPath, nextPath, canGoNext, onBack, onNext, onSelectStep } =
    useStepNavigation({ step, showId, hasHall, hasShowtime, hasSeat });

  // Memoized so the purely presentational rail keeps its memo between the
  // shell re-renders that change neither the step nor the draft.
  const stepItems = useMemo(
    () => buildStepItems({ currentStep: step, hasHall, hasShowtime, hasSeat }),
    [step, hasHall, hasShowtime, hasSeat],
  );

  return {
    isDraftMissing,
    overline,
    title,
    subhead,
    backPath,
    nextPath,
    canGoNext,
    stepItems,
    onBack,
    onNext,
    onSelectStep,
  };
};

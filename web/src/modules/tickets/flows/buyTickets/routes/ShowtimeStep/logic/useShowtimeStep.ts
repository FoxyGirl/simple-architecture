import { useCallback, useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import { BUY_TICKET_STEP } from '~/constants';
import { useCinemas } from '~/modules/tickets/flows/buyTickets/hooks/useCinemas';
import { selectPurchaseShowtime } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseShowtime';
import { getHallRedirectPath } from '~/modules/tickets/flows/buyTickets/utils/getHallRedirectPath';
import {
  selectPurchaseHall,
  selectPurchaseShow,
  selectPurchaseShowtimeId,
} from '~/store/ticketPurchase';
import { getBuyTicketStepPath } from '~/utils/buy-ticket-state/getBuyTicketStepPath';
import { isReady } from '~/utils/request-state/isReady';

import type { ShowtimeChipModel } from '../types';
import { splitShowtimeLabel } from './utils/splitShowtimeLabel';

/**
 * The showtime-step presenter: the catalog (cache first) resolves the chosen
 * hall, whose showtimes become the chip list. A step opened without a hall
 * redirects to the earliest incomplete step; selecting a showtime stores it
 * and opens the seat step. The draft show keeps the redirect home with the
 * shell.
 */
export const useShowtimeStep = () => {
  const navigate = useNavigate();
  const show = useSelector(selectPurchaseShow);
  const hall = useSelector(selectPurchaseHall);
  const selectedShowtimeId = useSelector(selectPurchaseShowtimeId);
  const { isLoading, isError, errorMessage, retry } = useCinemas();

  const showId = show?.id ?? null;
  const hallRedirectPath = getHallRedirectPath({
    showId,
    hasHall: hall !== null,
  });

  useEffect(() => {
    if (hallRedirectPath !== null) {
      navigate(hallRedirectPath, { replace: true });
    }
  }, [hallRedirectPath, navigate]);

  const onSelectShowtime = useCallback(
    (showtimeId: string) => {
      selectPurchaseShowtime(showtimeId);

      if (showId === null) return;

      navigate(getBuyTicketStepPath(showId, BUY_TICKET_STEP.SEAT));
    },
    [navigate, showId],
  );

  const showtimeCards = useMemo<ShowtimeChipModel[]>(
    () =>
      (hall?.showtimes ?? []).map((showtime) => ({
        id: showtime.id,
        ...splitShowtimeLabel(showtime.label),
        isSelected: showtime.id === selectedShowtimeId,
      })),
    [hall, selectedShowtimeId],
  );

  return {
    showtimeCards,
    hasShowtimes: showtimeCards.length > 0,
    isLoading,
    isError,
    isReady: isReady({ isLoading, isError }),
    errorMessage,
    onSelectShowtime,
    onRetry: retry,
  };
};

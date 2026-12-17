import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import { BUY_TICKET_STEP } from '~/constants';
import { useCinemas } from '~/modules/tickets/flows/buyTickets/hooks/useCinemas';
import { selectPurchaseHall } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseHall';
import {
  selectPurchaseHallId,
  selectPurchaseShow,
} from '~/store/ticketPurchase';
import { getBuyTicketStepPath } from '~/utils/buy-ticket-state/getBuyTicketStepPath';
import { isReady } from '~/utils/request-state/isReady';

import type { HallCardModel } from '../types';

const getHallMeta = (rows: number, seatsPerRow: number): string =>
  `${rows} rows · ${rows * seatsPerRow} seats`;

/**
 * The hall-step presenter: reads the cached catalog (fetching it on a cold
 * cache through `useCinemas`), prepares the hall cards, and records the
 * chosen hall before opening the showtime step. The draft show is the shell's
 * guard; selecting without one never navigates.
 */
export const useHallStep = () => {
  const navigate = useNavigate();
  const show = useSelector(selectPurchaseShow);
  const selectedHallId = useSelector(selectPurchaseHallId);
  const { cinemas, isLoading, isError, errorMessage, retry } = useCinemas();

  const onSelectHall = useCallback(
    (hallId: string) => {
      selectPurchaseHall(hallId);

      if (show === null) return;

      navigate(getBuyTicketStepPath(show.id, BUY_TICKET_STEP.SHOWTIME));
    },
    [navigate, show],
  );

  const hallCards = useMemo<HallCardModel[]>(
    () =>
      (cinemas ?? []).map((hall) => ({
        id: hall.id,
        name: hall.name,
        meta: getHallMeta(hall.rows, hall.seatsPerRow),
        features: hall.features,
        isSelected: hall.id === selectedHallId,
      })),
    [cinemas, selectedHallId],
  );

  return {
    hallCards,
    hasHalls: hallCards.length > 0,
    isLoading,
    isError,
    isReady: isReady({ isLoading, isError }),
    errorMessage,
    onSelectHall,
    onRetry: retry,
  };
};

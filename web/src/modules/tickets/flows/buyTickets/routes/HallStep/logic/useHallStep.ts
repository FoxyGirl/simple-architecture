import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';

import { trackTicketHallSelect } from '~/libs/analytics';

import {
  selectPurchaseHallId,
  selectPurchaseShow,
} from '~/store/ticketPurchase';

import { useCinemas } from '~/modules/tickets/flows/buyTickets/hooks/useCinemas';

import { selectPurchaseHall } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseHall';

import { isReady } from '~/utils/request-state/isReady';
import type { HallCardModel } from '../types';
import { getHallMeta } from './utils/getHallMeta';

/**
 * The hall-step presenter: reads the cached catalog (fetching it on a cold
 * cache through `useCinemas`), prepares the hall cards and records the chosen
 * hall, tracking the selection with its display name and the draft's show
 * identity. Without a show in the draft (an incomplete draft renders the
 * step's empty state) nothing is tracked. The selection only updates the
 * draft — the shell's footer opens the showtime step.
 */
export const useHallStep = () => {
  const show = useSelector(selectPurchaseShow);
  const selectedHallId = useSelector(selectPurchaseHallId);
  const { cinemas, isLoading, isError, errorMessage, retry } = useCinemas();

  const onSelectHall = useCallback(
    (hallId: string) => {
      const hall = cinemas?.find((entry) => entry.id === hallId);

      selectPurchaseHall(hallId);

      if (show === null) return;

      trackTicketHallSelect({ show, hallId, hallName: hall?.name ?? '' });
    },
    [cinemas, show],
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

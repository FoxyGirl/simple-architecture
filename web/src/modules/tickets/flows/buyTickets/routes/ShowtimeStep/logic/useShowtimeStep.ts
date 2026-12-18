import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';

import { trackTicketShowtimeSelect } from '~/libs/analytics';

import {
  selectPurchaseHall,
  selectPurchaseShowtimeId,
} from '~/store/ticketPurchase';

import { useCinemas } from '~/modules/tickets/flows/buyTickets/hooks/useCinemas';

import { selectPurchaseShowtime } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseShowtime';

import { isReady } from '~/utils/request-state/isReady';
import type { ShowtimeChipModel } from '../types';
import { splitShowtimeLabel } from './utils/splitShowtimeLabel';

/**
 * The showtime-step presenter: the catalog (cache first) resolves the chosen
 * hall, whose showtimes become the chip list. Without a hall the step offers
 * an empty state instead of a redirect; selecting a showtime only records it
 * and tracks the choice — the shell's footer opens the seat step.
 */
export const useShowtimeStep = () => {
  const hall = useSelector(selectPurchaseHall);
  const selectedShowtimeId = useSelector(selectPurchaseShowtimeId);
  const { isLoading, isError, errorMessage, retry } = useCinemas();

  const isEmpty = hall === null;

  const onSelectShowtime = useCallback(
    (showtimeId: string) => {
      const showtime = hall?.showtimes.find((entry) => entry.id === showtimeId);

      selectPurchaseShowtime(showtimeId);
      trackTicketShowtimeSelect(
        hall?.name ?? '',
        showtimeId,
        showtime?.label ?? '',
      );
    },
    [hall],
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
    isEmpty,
    onSelectShowtime,
    onRetry: retry,
  };
};

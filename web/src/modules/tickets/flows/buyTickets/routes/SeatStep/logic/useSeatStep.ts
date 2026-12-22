import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import { trackTicketSeatSelect } from '~/libs/analytics';

import {
  selectPurchaseHall,
  selectPurchaseSeats,
  selectPurchaseShow,
  selectPurchaseShowtime,
  selectSeatMap,
  selectSeatMapError,
} from '~/store/ticketPurchase';
import type { RootState } from '~/store/types';

import { fetchHallSeats } from '~/modules/tickets/flows/buyTickets/tasks/fetchHallSeats';
import { togglePurchaseSeat } from '~/modules/tickets/flows/buyTickets/tasks/togglePurchaseSeat';

import { formatSeatCountLabel } from '~/modules/tickets/flows/buyTickets/utils/formatSeatCountLabel';
import type { SeatRef } from '~/types/tickets';
import { isReady } from '~/utils/request-state/isReady';
import { buildSeatRows } from './utils/buildSeatRows';
import { getIsSeatStepEmpty } from './utils/getIsSeatStepEmpty';

/**
 * The seat-step presenter: a cold hall map is fetched on mount (the cached
 * map renders first), the flattened seats become per-row prepared models,
 * and an available seat toggles in the draft — the shell's footer opens the
 * summary. Without the hall or showtime the step shows an empty state;
 * occupied seats never reach the selection Task, and a toggle is tracked
 * with the draft's show identity only — without a show nothing is tracked.
 */
export const useSeatStep = () => {
  const show = useSelector(selectPurchaseShow);
  const hall = useSelector(selectPurchaseHall);
  const showtime = useSelector(selectPurchaseShowtime);
  const selectedSeats = useSelector(selectPurchaseSeats);
  const seats = useSelector((state: RootState) =>
    hall === null ? null : selectSeatMap(state, hall.id),
  );
  const seatMapError = useSelector(selectSeatMapError);
  const [isLoading, setIsLoading] = useState(seats === null);
  const hasFetched = useRef(false);

  const hasHall = hall !== null;
  const hasShowtime = showtime !== null;
  const isEmpty = getIsSeatStepEmpty({ hasHall, hasShowtime });

  useEffect(() => {
    if (hall === null || seats !== null || hasFetched.current) return;
    hasFetched.current = true;

    void fetchHallSeats(hall.id).finally(() => setIsLoading(false));
  }, [hall, seats]);

  const onRetry = useCallback(async () => {
    if (hall === null) return;

    setIsLoading(true);
    await fetchHallSeats(hall.id);
    setIsLoading(false);
  }, [hall]);

  const onSelectSeat = useCallback(
    (seat: SeatRef) => {
      const cell = seats?.find(
        (entry) => entry.row === seat.row && entry.number === seat.number,
      );

      if (cell === undefined || cell.occupied) return;

      const isSelected = !selectedSeats.some(
        (selected) =>
          selected.row === cell.row && selected.number === cell.number,
      );

      togglePurchaseSeat({ row: cell.row, number: cell.number });

      if (show === null) return;

      trackTicketSeatSelect({
        show,
        seat: { row: cell.row, number: cell.number },
        selected: isSelected,
        seatCount: selectedSeats.length + (isSelected ? 1 : -1),
      });
    },
    [seats, selectedSeats, show],
  );

  const seatRows = useMemo(
    () => buildSeatRows(seats ?? [], selectedSeats),
    [seats, selectedSeats],
  );
  const selectionLabel = formatSeatCountLabel(selectedSeats.length);
  const isError = seatMapError !== null;

  return {
    seatRows,
    hasSeats: seatRows.length > 0,
    isLoading,
    isError,
    isReady: isReady({ isLoading, isError }),
    errorMessage: seatMapError,
    isEmpty,
    selectionLabel,
    onSelectSeat,
    onRetry,
  };
};

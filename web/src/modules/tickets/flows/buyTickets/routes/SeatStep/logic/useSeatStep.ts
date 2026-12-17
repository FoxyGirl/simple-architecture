import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import { BUY_TICKET_STEP } from '~/constants';
import { fetchHallSeats } from '~/modules/tickets/flows/buyTickets/tasks/fetchHallSeats';
import { togglePurchaseSeat } from '~/modules/tickets/flows/buyTickets/tasks/togglePurchaseSeat';
import { getPurchaseStepGuardPath } from '~/modules/tickets/flows/buyTickets/utils/getPurchaseStepGuardPath';
import {
  selectPurchaseHall,
  selectPurchaseSeats,
  selectPurchaseShow,
  selectPurchaseShowtime,
  selectSeatMap,
  selectSeatMapError,
} from '~/store/ticketPurchase';
import type { RootState } from '~/store/types';
import { isReady } from '~/utils/request-state/isReady';
import type { SeatRef } from '~/types/tickets';

import { buildSeatRows } from './utils/buildSeatRows';

/**
 * The seat-step presenter: a cold hall map is fetched on mount (the cached
 * map renders first), the flattened seats become per-row prepared models,
 * and an available seat toggles in the draft — the shell's footer opens the
 * summary. A step opened without the hall or showtime redirects to the
 * earliest incomplete step; occupied seats never reach the selection Task.
 */
export const useSeatStep = () => {
  const navigate = useNavigate();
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

  const showId = show?.id ?? null;
  const redirectPath = getPurchaseStepGuardPath({
    showId,
    targetStep: BUY_TICKET_STEP.SEAT,
    hasHall: hall !== null,
    hasShowtime: showtime !== null,
    hasSeat: selectedSeats.length > 0,
  });

  useEffect(() => {
    if (redirectPath !== null) {
      navigate(redirectPath, { replace: true });
    }
  }, [redirectPath, navigate]);

  useEffect(() => {
    if (hall === null || seats !== null || hasFetched.current) return;
    hasFetched.current = true;

    void fetchHallSeats(hall.id).then(() => setIsLoading(false));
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

      togglePurchaseSeat({ row: cell.row, number: cell.number });
    },
    [seats],
  );

  const seatRows = useMemo(
    () => buildSeatRows(seats ?? [], selectedSeats),
    [seats, selectedSeats],
  );
  const selectedCount = selectedSeats.length;
  const selectionLabel = `${selectedCount} seat${selectedCount === 1 ? '' : 's'} selected`;
  const isError = seatMapError !== null;

  return {
    seatRows,
    hasSeats: seatRows.length > 0,
    isLoading,
    isError,
    isReady: isReady({ isLoading, isError }),
    errorMessage: seatMapError,
    selectionLabel,
    onSelectSeat,
    onRetry,
  };
};

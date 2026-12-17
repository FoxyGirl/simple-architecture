import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import { BUY_TICKET_STEP } from '~/constants';
import { fetchHallSeats } from '~/modules/tickets/flows/buyTickets/tasks/fetchHallSeats';
import { selectPurchaseSeat } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseSeat';
import { getPurchaseStepGuardPath } from '~/modules/tickets/flows/buyTickets/utils/getPurchaseStepGuardPath';
import {
  selectPurchaseHall,
  selectPurchaseSeat as selectDraftSeat,
  selectPurchaseShow,
  selectPurchaseShowtime,
  selectSeatMap,
  selectSeatMapError,
} from '~/store/ticketPurchase';
import type { RootState } from '~/store/types';
import { getBuyTicketStepPath } from '~/utils/buy-ticket-state/getBuyTicketStepPath';
import { isReady } from '~/utils/request-state/isReady';
import type { SeatRef } from '~/types/tickets';

import { buildSeatRows } from './utils/buildSeatRows';

/**
 * The seat-step presenter: a cold hall map is fetched on mount (the cached
 * map renders first), the flattened seats become per-row prepared models,
 * and selecting an available seat stores it and opens the summary. A step
 * opened without the hall or showtime redirects to the earliest incomplete
 * step; occupied seats never reach the selection Task.
 */
export const useSeatStep = () => {
  const navigate = useNavigate();
  const show = useSelector(selectPurchaseShow);
  const hall = useSelector(selectPurchaseHall);
  const showtime = useSelector(selectPurchaseShowtime);
  const selectedSeat = useSelector(selectDraftSeat);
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
    hasSeat: selectedSeat !== null,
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

      selectPurchaseSeat({ row: cell.row, number: cell.number });

      if (showId === null) return;

      navigate(getBuyTicketStepPath(showId, BUY_TICKET_STEP.SUMMARY));
    },
    [navigate, seats, showId],
  );

  const seatRows = useMemo(
    () => buildSeatRows(seats ?? [], selectedSeat),
    [seats, selectedSeat],
  );
  const isError = seatMapError !== null;

  return {
    seatRows,
    hasSeats: seatRows.length > 0,
    isLoading,
    isError,
    isReady: isReady({ isLoading, isError }),
    errorMessage: seatMapError,
    onSelectSeat,
    onRetry,
  };
};

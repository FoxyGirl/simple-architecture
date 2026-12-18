import { useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import {
  trackTicketPurchaseError,
  trackTicketPurchased,
} from '~/libs/analytics';

import {
  selectPurchaseHall,
  selectPurchaseSeats,
  selectPurchaseShow,
  selectPurchaseShowtime,
} from '~/store/ticketPurchase';

import { purchaseTicket } from '~/modules/tickets/flows/buyTickets/tasks/purchaseTicket';
import { resetPurchaseDraft } from '~/modules/tickets/flows/buyTickets/tasks/resetPurchaseDraft';

import { buildSummaryView } from './utils/buildSummaryView';
import { getHasPurchaseSummary } from './utils/getHasPurchaseSummary';

import { STATUS, TICKETS_PATH } from '~/constants';

import { notify } from '~/features/notification';
import { useTrackSummaryOpen } from './useTrackSummaryOpen';

/**
 * The summary-step presenter: reads the draft, prepares the show card and
 * the labelled rows, tracks the Summary arrival through the funnel hook
 * and confirms the purchase through the Task. An incomplete draft renders
 * an empty state instead of a redirect. Success reports the toast, tracks
 * the purchase, drops the draft and opens My Tickets; a failure tracks the
 * attempt, keeps the draft and exposes the backend message for the View,
 * so the visitor can retry without reselecting.
 */
export const useSummaryStep = () => {
  const navigate = useNavigate();
  const show = useSelector(selectPurchaseShow);
  const hall = useSelector(selectPurchaseHall);
  const showtime = useSelector(selectPurchaseShowtime);
  const seats = useSelector(selectPurchaseSeats);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const hasCompleted = useRef(false);

  // The finished draft is dropped when the success navigation unmounts the
  // summary. Resetting it while the flow frame is still mounted would make
  // the shell's missing-draft guard race the route change and send the user
  // home instead of My Tickets.
  useEffect(
    () => () => {
      if (hasCompleted.current) {
        resetPurchaseDraft();
      }
    },
    [],
  );

  const hasSummary = getHasPurchaseSummary({
    hasShow: show !== null,
    hasHall: hall !== null,
    hasShowtime: showtime !== null,
    hasSeats: seats.length > 0,
  });

  useTrackSummaryOpen({
    hasSummary,
    show,
    hall,
    showtime,
    seatCount: seats.length,
  });

  const onConfirm = async () => {
    if (isSubmitting) return;
    if (show === null) return;
    if (hall === null) return;
    if (showtime === null) return;
    if (seats.length === 0) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    const result = await purchaseTicket({
      show,
      hallId: hall.id,
      showtimeId: showtime.id,
      seats,
    });

    if (result.status === STATUS.ERROR) {
      setErrorMessage(result.message);
      notify.error(result.message);
      trackTicketPurchaseError(result.message, show, seats.length);
      setIsSubmitting(false);
      return;
    }

    notify.success('Ticket purchased. Your seats are booked.');
    trackTicketPurchased(result.ticket);
    hasCompleted.current = true;
    navigate(TICKETS_PATH);
  };

  const { showCard, summaryRows } = useMemo(
    () => buildSummaryView({ show, hall, showtime, seats }),
    [hall, seats, show, showtime],
  );

  return {
    showCard,
    summaryRows,
    hasSummary,
    isSubmitting,
    errorMessage,
    onConfirm,
  };
};

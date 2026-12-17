import { useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import { BUY_TICKET_STEP, STATUS, TICKETS_PATH } from '~/constants';
import { notify } from '~/features/notification';
import { trackTicketPurchased } from '~/libs/analytics';
import { purchaseTicket } from '~/modules/tickets/flows/buyTickets/tasks/purchaseTicket';
import { resetPurchaseDraft } from '~/modules/tickets/flows/buyTickets/tasks/resetPurchaseDraft';
import { getPurchaseStepGuardPath } from '~/modules/tickets/flows/buyTickets/utils/getPurchaseStepGuardPath';
import {
  selectPurchaseHall,
  selectPurchaseSeats,
  selectPurchaseShow,
  selectPurchaseShowtime,
} from '~/store/ticketPurchase';

import { buildSummaryView } from './utils/buildSummaryView';
import { getHasPurchaseSummary } from './utils/getHasPurchaseSummary';

/**
 * The summary-step presenter: reads the complete draft, prepares the show
 * card and the labelled rows, and confirms the purchase through the Task.
 * Success reports the toast, tracks the purchase, drops the draft and opens
 * My Tickets; a failure keeps the draft and exposes the backend message for
 * the View, so the visitor can retry without reselecting.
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

  const showId = show?.id ?? null;
  const hasSummary = getHasPurchaseSummary({
    hasShow: show !== null,
    hasHall: hall !== null,
    hasShowtime: showtime !== null,
    hasSeats: seats.length > 0,
  });
  const redirectPath = getPurchaseStepGuardPath({
    showId,
    targetStep: BUY_TICKET_STEP.SUMMARY,
    hasHall: hall !== null,
    hasShowtime: showtime !== null,
    hasSeat: seats.length > 0,
  });

  useEffect(() => {
    if (redirectPath !== null) {
      navigate(redirectPath, { replace: true });
    }
  }, [redirectPath, navigate]);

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

import { useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import { useFeatureFlag } from '~/libs/featureFlags';

import { FEATURE_FLAG, HOME_PATH } from '~/constants';
import { fetchMyTickets } from '~/modules/tickets/tasks/fetchMyTickets';
import { selectSessionEmail } from '~/store/session';
import { selectMyTickets, selectMyTicketsError } from '~/store/tickets';
import { isFailed } from '~/utils/request-state/isFailed';

import { buildTicketCards } from './utils/buildTicketCards';
import { getIsEmptyTickets } from './utils/getIsEmptyTickets';

/**
 * The My Tickets presenter: runs the list Task on mount, reads the
 * backend-owned tickets from the Entity and prepares the card models, the
 * request flags and the empty state the View renders. The prepared cards are
 * split into upcoming visits and past visits (most recent first) against a
 * per-visit clock snapshot. A cached list renders while the refresh is in
 * flight; a failure exposes the Task's message as an error panel with a
 * retry. The page is route-guarded, so the stored email is only used for the
 * subhead copy.
 */
export const useMyTicketsPage = () => {
  const navigate = useNavigate();
  const email = useSelector(selectSessionEmail);
  const tickets = useSelector(selectMyTickets);
  const ticketsError = useSelector(selectMyTicketsError);
  const [isLoading, setIsLoading] = useState(tickets === null);
  // The clock is snapshotted once per page visit, outside re-renders, so the
  // upcoming/past classification stays stable while the page is open.
  const [visitNow] = useState(() => Date.now());
  const hasFetched = useRef(false);

  const canBuyTicket = useFeatureFlag(FEATURE_FLAG.BUY_TICKET);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    void fetchMyTickets().then(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    if (!canBuyTicket) {
      navigate(HOME_PATH, { replace: true });
    }
  }, [canBuyTicket, navigate]);

  const onRetry = async () => {
    setIsLoading(true);
    await fetchMyTickets();
    setIsLoading(false);
  };

  const ticketCards = useMemo(
    () => buildTicketCards(tickets ?? [], visitNow),
    [tickets, visitNow],
  );

  // The split keeps the server order (soonest first) for upcoming visits and
  // reverses the past ones, so the history reads most recent first.
  const upcomingCards = useMemo(
    () => ticketCards.filter((card) => !card.isPast),
    [ticketCards],
  );
  const pastCards = useMemo(
    () => ticketCards.filter((card) => card.isPast).reverse(),
    [ticketCards],
  );

  const hasRequestError = ticketsError !== null;
  const isError = isFailed({ isLoading, isError: hasRequestError });
  const isEmpty = getIsEmptyTickets({
    isLoading,
    isError: hasRequestError,
    ticketsCount: ticketCards.length,
  });
  const hasUpcoming = upcomingCards.length > 0;
  const hasPast = pastCards.length > 0;

  return {
    subhead: `Tickets purchased with ${email ?? 'your account'} — only your own purchases, kept across sign-ins.`,
    upcomingCards,
    pastCards,
    hasTickets: ticketCards.length > 0,
    hasUpcoming,
    hasPast,
    isLoading,
    isError,
    isEmpty,
    errorMessage: ticketsError,
    onRetry,
    onBrowseShows: () => navigate(HOME_PATH),
  };
};

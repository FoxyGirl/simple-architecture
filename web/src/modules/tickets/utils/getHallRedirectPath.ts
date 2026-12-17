import { BUY_TICKET_STEP } from '~/constants';
import { getBuyTicketStepPath } from '~/utils/buy-ticket-state/getBuyTicketStepPath';

type HallRedirectParams = {
  showId: number | null;
  hasHall: boolean;
};

/**
 * The earliest-incomplete-step fallback of the showtime (and later seat)
 * steps: with a draft show but no hall, the visitor belongs on the hall step;
 * without a show the wizard shell owns the redirect home, so there is no
 * path to prepare here.
 */
export const getHallRedirectPath = ({
  showId,
  hasHall,
}: HallRedirectParams): string | null =>
  showId !== null && !hasHall
    ? getBuyTicketStepPath(showId, BUY_TICKET_STEP.HALL)
    : null;

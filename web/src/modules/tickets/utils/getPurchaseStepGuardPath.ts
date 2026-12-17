import { BUY_TICKET_STEP, type BuyTicketStep } from '~/constants';
import { getBuyTicketStepPath } from '~/utils/buy-ticket-state/getBuyTicketStepPath';

type PurchaseStepGuardParams = {
  showId: number | null;
  targetStep: BuyTicketStep;
  hasHall: boolean;
  hasShowtime: boolean;
  hasSeat: boolean;
};

/**
 * The earliest-incomplete-step fallback shared by the wizard's later steps:
 * the seat step needs a hall and a showtime, and the summary also needs a
 * seat. Without a draft show the wizard shell owns the redirect home, so no
 * path is prepared here.
 */
export const getPurchaseStepGuardPath = ({
  showId,
  targetStep,
  hasHall,
  hasShowtime,
  hasSeat,
}: PurchaseStepGuardParams): string | null => {
  if (showId === null) return null;

  if (!hasHall) {
    return getBuyTicketStepPath(showId, BUY_TICKET_STEP.HALL);
  }

  if (!hasShowtime) {
    return getBuyTicketStepPath(showId, BUY_TICKET_STEP.SHOWTIME);
  }

  if (targetStep === BUY_TICKET_STEP.SUMMARY && !hasSeat) {
    return getBuyTicketStepPath(showId, BUY_TICKET_STEP.SEAT);
  }

  return null;
};

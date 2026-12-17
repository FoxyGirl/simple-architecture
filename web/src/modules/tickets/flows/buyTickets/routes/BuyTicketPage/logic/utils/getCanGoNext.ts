import { BUY_TICKET_STEP, type BuyTicketStep } from '~/constants';

type CanGoNextParams = {
  step: BuyTicketStep;
  hasHall: boolean;
  hasShowtime: boolean;
  hasSeat: boolean;
};

/**
 * Whether the mounted step's selection is complete enough for Next: the hall
 * step needs a hall, the showtime step a showtime and the seat step a seat.
 * The summary step never offers Next — its Confirm purchase action owns the
 * completion.
 */
export const getCanGoNext = ({
  step,
  hasHall,
  hasShowtime,
  hasSeat,
}: CanGoNextParams): boolean => {
  if (step === BUY_TICKET_STEP.HALL) return hasHall;
  if (step === BUY_TICKET_STEP.SHOWTIME) return hasShowtime;
  if (step === BUY_TICKET_STEP.SEAT) return hasSeat;

  return false;
};

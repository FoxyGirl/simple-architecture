import { formatSeatCountLabel } from '~/modules/tickets/flows/buyTickets/utils/formatSeatCountLabel';
import type { Show } from '~/types/show';
import type { Cinema, SeatRef, Showtime } from '~/types/tickets';
import { formatNetwork } from '~/utils/show-format/formatNetwork';
import { formatYear } from '~/utils/show-format/formatYear';

import { BUY_TICKET_STEP, type BuyTicketStep } from '~/constants';
import {
  FLOW_STEPS,
  FLOW_STEP_TITLE,
} from '~/modules/tickets/flows/buyTickets/constants';

type FlowStepMetaParams = {
  step: BuyTicketStep;
  show: Show | null;
  hall: Cinema | null;
  showtime: Showtime | null;
  selectedSeats: SeatRef[];
};

/** The header the flow shell renders for the mounted step. */
export type FlowStepMeta = {
  overline: string;
  title: string;
  subhead: string;
};

type ResolvedParams = FlowStepMetaParams & { show: Show };

const SUBHEAD_BUILDERS: Record<
  BuyTicketStep,
  (params: ResolvedParams) => string
> = {
  [BUY_TICKET_STEP.HALL]: ({ show }) =>
    `${show.name} · ${formatYear(show)} · ${formatNetwork(show)} — pick one of the available halls to see its showtimes.`,
  [BUY_TICKET_STEP.SHOWTIME]: ({ show, hall }) =>
    `${show.name} · ${hall?.name ?? 'the selected hall'} — choose when you want to watch.`,
  [BUY_TICKET_STEP.SEAT]: ({ show, hall, showtime, selectedSeats }) => {
    const showtimeLabel = showtime === null ? '' : ` · ${showtime.label}`;
    const seatLabel = formatSeatCountLabel(selectedSeats.length);

    return `${show.name} · ${hall?.name ?? 'the selected hall'}${showtimeLabel} — ${seatLabel}. Darkened seats are already taken.`;
  },
  [BUY_TICKET_STEP.SUMMARY]: () =>
    'Check the details below — confirming saves the ticket to your account.',
};

/**
 * The flow shell's header meta: the step overline, the step title and the
 * subhead naming the current selection. The subhead is empty without a draft
 * show — the shell is redirecting home in that state and renders nothing.
 */
export const getFlowStepMeta = (params: FlowStepMetaParams): FlowStepMeta => {
  const stepIndex = FLOW_STEPS.indexOf(params.step);
  const subhead =
    params.show === null
      ? ''
      : SUBHEAD_BUILDERS[params.step]({ ...params, show: params.show });

  return {
    overline: `BUY TICKET · STEP ${stepIndex + 1} OF ${FLOW_STEPS.length}`,
    title: FLOW_STEP_TITLE[params.step],
    subhead,
  };
};

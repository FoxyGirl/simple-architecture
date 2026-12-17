import { BUY_TICKET_STEP, type BuyTicketStep } from '~/constants';
import { WIZARD_STEPS, WIZARD_STEP_TITLE } from '~/modules/tickets/constants';
import { formatNetwork } from '~/utils/show-format/formatNetwork';
import { formatYear } from '~/utils/show-format/formatYear';
import type { Show } from '~/types/show';
import type { Cinema, Showtime } from '~/types/tickets';

type WizardStepMetaParams = {
  step: BuyTicketStep;
  show: Show | null;
  hall: Cinema | null;
  showtime: Showtime | null;
};

/** The header the wizard shell renders for the mounted step. */
export type WizardStepMeta = {
  overline: string;
  title: string;
  subhead: string;
};

type ResolvedParams = WizardStepMetaParams & { show: Show };

const SUBHEAD_BUILDERS: Record<
  BuyTicketStep,
  (params: ResolvedParams) => string
> = {
  [BUY_TICKET_STEP.HALL]: ({ show }) =>
    `${show.name} · ${formatYear(show)} · ${formatNetwork(show)} — pick one of the available halls to see its showtimes.`,
  [BUY_TICKET_STEP.SHOWTIME]: ({ show, hall }) =>
    `${show.name} · ${hall?.name ?? 'the selected hall'} — choose when you want to watch.`,
  [BUY_TICKET_STEP.SEAT]: ({ show, hall, showtime }) => {
    const showtimeLabel = showtime === null ? '' : ` · ${showtime.label}`;

    return `${show.name} · ${hall?.name ?? 'the selected hall'}${showtimeLabel} — darkened seats are already taken.`;
  },
  [BUY_TICKET_STEP.SUMMARY]: () =>
    'Check the details below — confirming saves the ticket to your account.',
};

/**
 * The wizard shell's header meta: the step overline, the step title and the
 * subhead naming the current selection. The subhead is empty without a draft
 * show — the shell is redirecting home in that state and renders nothing.
 */
export const getWizardStepMeta = (
  params: WizardStepMetaParams,
): WizardStepMeta => {
  const stepIndex = WIZARD_STEPS.indexOf(params.step);
  const subhead =
    params.show === null
      ? ''
      : SUBHEAD_BUILDERS[params.step]({ ...params, show: params.show });

  return {
    overline: `BUY TICKET · STEP ${stepIndex + 1} OF ${WIZARD_STEPS.length}`,
    title: WIZARD_STEP_TITLE[params.step],
    subhead,
  };
};

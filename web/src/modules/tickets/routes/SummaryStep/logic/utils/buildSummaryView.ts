import type { Show } from '~/types/show';
import type { Cinema, SeatRef, Showtime } from '~/types/tickets';
import { formatNetwork } from '~/utils/show-format/formatNetwork';
import { formatYear } from '~/utils/show-format/formatYear';

import type { SummaryRowModel, SummaryShowModel } from '../../types';

type SummaryViewParams = {
  show: Show | null;
  hall: Cinema | null;
  showtime: Showtime | null;
  seat: SeatRef | null;
};

/** The prepared show card and confirmation rows of the summary step. */
export type SummaryView = {
  showCard: SummaryShowModel | null;
  summaryRows: SummaryRowModel[];
};

/**
 * Narrows the purchase draft to what the summary View renders: the show
 * snapshot and the four labelled selections. The rows stay empty until the
 * draft is complete; the step guard owns the redirect in that state.
 */
export const buildSummaryView = ({
  show,
  hall,
  showtime,
  seat,
}: SummaryViewParams): SummaryView => {
  if (show === null) {
    return { showCard: null, summaryRows: [] };
  }

  const showCard: SummaryShowModel = {
    showName: show.name,
    posterUrl: show.image?.medium ?? null,
    meta: `${formatYear(show)} · ${formatNetwork(show)}`,
    genres: show.genres.join(' · '),
  };

  if (hall === null || showtime === null || seat === null) {
    return { showCard, summaryRows: [] };
  }

  return {
    showCard,
    summaryRows: [
      {
        id: 'show',
        label: 'Show',
        value: `${show.name} · ${formatYear(show)} · ${formatNetwork(show)}`,
      },
      { id: 'hall', label: 'Hall', value: hall.name },
      { id: 'showtime', label: 'Showtime', value: showtime.label },
      {
        id: 'seat',
        label: 'Seat',
        value: `Row ${seat.row} · Seat ${seat.number}`,
      },
    ],
  };
};

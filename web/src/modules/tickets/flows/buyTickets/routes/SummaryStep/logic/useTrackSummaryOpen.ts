import { useEffect, useRef } from 'react';

import { trackTicketSummaryOpen } from '~/libs/analytics';

import type { Show } from '~/types/show';
import type { Cinema, Showtime } from '~/types/tickets';

type TrackSummaryOpenParams = {
  hasSummary: boolean;
  show: Show | null;
  hall: Cinema | null;
  showtime: Showtime | null;
  seatCount: number;
};

/**
 * The funnel's Summary-arrival stage: tracked once per mount — the ref
 * guard survives StrictMode's double-invoked effects — and only while the
 * draft is complete (`hasSummary`), so the empty state never fakes the
 * stage. The null guards narrow the same complete draft for the payload.
 */
export const useTrackSummaryOpen = ({
  hasSummary,
  show,
  hall,
  showtime,
  seatCount,
}: TrackSummaryOpenParams): void => {
  const hasTracked = useRef(false);

  useEffect(() => {
    if (hasTracked.current) return;
    if (!hasSummary) return;
    if (show === null) return;
    if (hall === null) return;
    if (showtime === null) return;

    hasTracked.current = true;
    trackTicketSummaryOpen({
      show,
      hallName: hall.name,
      showtimeLabel: showtime.label,
      seatCount,
    });
  }, [hall, hasSummary, seatCount, show, showtime]);
};

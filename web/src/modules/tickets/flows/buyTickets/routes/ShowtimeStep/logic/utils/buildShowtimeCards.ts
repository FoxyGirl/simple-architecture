import type { Showtime } from '~/types/tickets';
import type { ShowtimeChipModel } from '../../types';

import { splitShowtimeLabel } from './splitShowtimeLabel';

type BuildShowtimeCardsParams = {
  showtimes: Showtime[];
  selectedShowtimeId: string | null;
};

/**
 * Prepares the chosen hall's showtimes into the chip models the step's list
 * renders: every catalog label splits into its day and time halves and the
 * stored selection is marked.
 */
export const buildShowtimeCards = ({
  showtimes,
  selectedShowtimeId,
}: BuildShowtimeCardsParams): ShowtimeChipModel[] =>
  showtimes.map((showtime) => ({
    id: showtime.id,
    ...splitShowtimeLabel(showtime.label),
    isSelected: showtime.id === selectedShowtimeId,
  }));

import type { Show } from '~/types/show';
import type { Cinema, SeatCell, SeatRef, Showtime } from '~/types/tickets';

import type { RootState } from '../types';

/** The show the current purchase draft was started from. */
export const selectPurchaseShow = (state: RootState): Show | null =>
  state.ticketPurchase.draft.show;

/** The hall chosen in the draft, if any. */
export const selectPurchaseHallId = (state: RootState): string | null =>
  state.ticketPurchase.draft.hallId;

/** The showtime chosen in the draft, if any. */
export const selectPurchaseShowtimeId = (state: RootState): string | null =>
  state.ticketPurchase.draft.showtimeId;

/** The seats chosen in the draft, in selection order. */
export const selectPurchaseSeats = (state: RootState): SeatRef[] =>
  state.ticketPurchase.draft.seats;

/** The fetched hall list, or null before the first successful fetch. */
export const selectCinemas = (state: RootState): Cinema[] | null =>
  state.ticketPurchase.cinemas;

/** The message of the last failed hall-list fetch, if any. */
export const selectCinemasError = (state: RootState): string | null =>
  state.ticketPurchase.cinemasError;

/** The cached seat map of one hall, or null when it was never fetched. */
export const selectSeatMap = (
  state: RootState,
  hallId: string,
): SeatCell[] | null => state.ticketPurchase.seatMaps[hallId] ?? null;

/** The message of the last failed seat-map fetch, if any. */
export const selectSeatMapError = (state: RootState): string | null =>
  state.ticketPurchase.seatMapError;

/** The draft's hall resolved against the cached catalog, if both hold. */
export const selectPurchaseHall = (state: RootState): Cinema | null => {
  const { cinemas, draft } = state.ticketPurchase;

  if (!cinemas || draft.hallId === null) return null;

  return cinemas.find((hall) => hall.id === draft.hallId) ?? null;
};

/** The draft's showtime resolved against its hall, if the draft holds both. */
export const selectPurchaseShowtime = (state: RootState): Showtime | null => {
  const hall = selectPurchaseHall(state);
  const { showtimeId } = state.ticketPurchase.draft;

  if (!hall || showtimeId === null) return null;

  return hall.showtimes.find((showtime) => showtime.id === showtimeId) ?? null;
};

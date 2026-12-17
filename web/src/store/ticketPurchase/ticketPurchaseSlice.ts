import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { Show } from '~/types/show';
import type { Cinema, SeatCell, SeatRef } from '~/types/tickets';

import type { TicketPurchaseDraft, TicketPurchaseState } from './types';

const EMPTY_DRAFT: TicketPurchaseDraft = {
  show: null,
  hallId: null,
  showtimeId: null,
  seat: null,
};

const EMPTY_STATE: TicketPurchaseState = {
  draft: EMPTY_DRAFT,
  cinemas: null,
  cinemasError: null,
  seatMaps: {},
  seatMapError: null,
};

const ticketPurchaseSlice = createSlice({
  name: 'ticketPurchase',
  // The store is the single source of truth of the wizard draft: it survives
  // the navigation between the step routes, and nothing hydrates it from the
  // URL.
  initialState: EMPTY_STATE,
  reducers: {
    // A fresh purchase: the show snapshot replaces the whole draft, so no
    // hall, showtime or seat of an earlier run survives.
    beginTicketPurchase(state, action: PayloadAction<Show>) {
      state.draft = { ...EMPTY_DRAFT, show: action.payload };
    },
    // Every selection nulls the steps after it, keeping the draft coherent
    // when the user walks back and changes an earlier choice.
    applyPurchaseHall(state, action: PayloadAction<string>) {
      state.draft.hallId = action.payload;
      state.draft.showtimeId = null;
      state.draft.seat = null;
    },
    applyPurchaseShowtime(state, action: PayloadAction<string>) {
      state.draft.showtimeId = action.payload;
      state.draft.seat = null;
    },
    applyPurchaseSeat(state, action: PayloadAction<SeatRef>) {
      state.draft.seat = action.payload;
    },
    resetTicketPurchaseDraft(state) {
      state.draft = { ...EMPTY_DRAFT };
    },
    // Backend-owned catalog payloads stored verbatim; a fresh success clears
    // the previous error message.
    setCinemas(state, action: PayloadAction<Cinema[]>) {
      state.cinemas = action.payload;
      state.cinemasError = null;
    },
    setCinemasError(state, action: PayloadAction<string | null>) {
      state.cinemasError = action.payload;
    },
    setSeatMap(
      state,
      action: PayloadAction<{ hallId: string; seats: SeatCell[] }>,
    ) {
      state.seatMaps[action.payload.hallId] = action.payload.seats;
      state.seatMapError = null;
    },
    setSeatMapError(state, action: PayloadAction<string | null>) {
      state.seatMapError = action.payload;
    },
    // Logout and a failed boot restore reset the Entity, so no draft or
    // cached catalog of a previous user survives a user switch. Sign-in keeps
    // a guest-started draft on purpose: the Buy Ticket flow starts it before
    // the `/login` detour and resumes the same wizard after sign-in.
    clearTicketPurchase: () => ({
      ...EMPTY_STATE,
      draft: { ...EMPTY_DRAFT },
      seatMaps: {},
    }),
  },
});

export const {
  applyPurchaseHall,
  applyPurchaseSeat,
  applyPurchaseShowtime,
  beginTicketPurchase,
  clearTicketPurchase,
  resetTicketPurchaseDraft,
  setCinemas,
  setCinemasError,
  setSeatMap,
  setSeatMapError,
} = ticketPurchaseSlice.actions;
export const ticketPurchaseReducer = ticketPurchaseSlice.reducer;

import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { Show } from '~/types/show';
import type { Cinema, SeatCell, SeatRef } from '~/types/tickets';

import type { TicketPurchaseDraft, TicketPurchaseState } from './types';

const createEmptyDraft = (): TicketPurchaseDraft => ({
  show: null,
  hallId: null,
  showtimeId: null,
  seats: [],
});

const EMPTY_STATE: TicketPurchaseState = {
  draft: createEmptyDraft(),
  cinemas: null,
  cinemasError: null,
  seatMaps: {},
  seatMapError: null,
};

const ticketPurchaseSlice = createSlice({
  name: 'ticketPurchase',
  // The store is the single source of truth of the flow draft: it survives
  // the navigation between the step routes, and nothing hydrates it from the
  // URL.
  initialState: EMPTY_STATE,
  reducers: {
    // A fresh purchase: the show snapshot replaces the whole draft, so no
    // hall, showtime or seats of an earlier run survive.
    beginTicketPurchase(state, action: PayloadAction<Show>) {
      state.draft = { ...createEmptyDraft(), show: action.payload };
    },
    // Every selection clears the steps after it, keeping the draft coherent
    // when the user walks back and changes an earlier choice.
    applyPurchaseHall(state, action: PayloadAction<string>) {
      state.draft.hallId = action.payload;
      state.draft.showtimeId = null;
      state.draft.seats = [];
    },
    applyPurchaseShowtime(state, action: PayloadAction<string>) {
      state.draft.showtimeId = action.payload;
      state.draft.seats = [];
    },
    // Toggles a seat on the flow's third step: a fresh address joins the list
    // in selection order, a repeated one leaves it. There is no seat limit.
    togglePurchaseSeat(state, action: PayloadAction<SeatRef>) {
      const { row, number } = action.payload;
      const index = state.draft.seats.findIndex(
        (seat) => seat.row === row && seat.number === number,
      );

      if (index === -1) {
        state.draft.seats.push(action.payload);
        return;
      }

      state.draft.seats.splice(index, 1);
    },
    resetTicketPurchaseDraft(state) {
      state.draft = createEmptyDraft();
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
    // the `/login` detour and resumes the same flow after sign-in.
    clearTicketPurchase: () => ({
      ...EMPTY_STATE,
      draft: createEmptyDraft(),
      seatMaps: {},
    }),
  },
});

export const {
  applyPurchaseHall,
  applyPurchaseShowtime,
  beginTicketPurchase,
  clearTicketPurchase,
  resetTicketPurchaseDraft,
  setCinemas,
  setCinemasError,
  setSeatMap,
  setSeatMapError,
  togglePurchaseSeat,
} = ticketPurchaseSlice.actions;
export const ticketPurchaseReducer = ticketPurchaseSlice.reducer;

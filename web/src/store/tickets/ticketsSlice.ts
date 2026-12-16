import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { Ticket } from '~/types/tickets';

import type { TicketsState } from './types';

const EMPTY_STATE: TicketsState = {
  tickets: null,
  error: null,
};

const ticketsSlice = createSlice({
  name: 'tickets',
  initialState: EMPTY_STATE,
  reducers: {
    // Backend-owned payload stored verbatim — the list order and contents
    // are exactly what `GET /api/tickets` answered.
    setTickets(state, action: PayloadAction<Ticket[]>) {
      state.tickets = action.payload;
      state.error = null;
    },
    setTicketsError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
    // A created purchase joins the mirror immediately, so the My Tickets
    // page shows it before its next refetch settles.
    appendTicket(state, action: PayloadAction<Ticket>) {
      state.tickets = [...(state.tickets ?? []), action.payload];
    },
    clearTickets: () => ({ ...EMPTY_STATE }),
  },
});

export const { appendTicket, clearTickets, setTickets, setTicketsError } =
  ticketsSlice.actions;
export const ticketsReducer = ticketsSlice.reducer;

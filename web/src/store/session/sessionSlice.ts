import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { AuthSession } from '~/types/auth';

import type { SessionState } from './types';

const EMPTY_STATE: SessionState = { email: null };

const sessionSlice = createSlice({
  name: 'session',
  initialState: EMPTY_STATE,
  reducers: {
    setSession(state, action: PayloadAction<AuthSession>) {
      state.email = action.payload.email;
    },
    clearSession(state) {
      state.email = null;
    },
  },
});

export const { clearSession, setSession } = sessionSlice.actions;
export const sessionReducer = sessionSlice.reducer;

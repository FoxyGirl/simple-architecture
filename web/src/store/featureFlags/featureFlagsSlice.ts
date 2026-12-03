import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { FeatureFlags, FeatureFlagsState } from './types';

const EMPTY_STATE: FeatureFlagsState = { flags: null };

const featureFlagsSlice = createSlice({
  name: 'featureFlags',
  initialState: EMPTY_STATE,
  reducers: {
    // Backend-synced state: every read and every mutation answers with the
    // full flag object, so the payload is stored verbatim — the backend is
    // the source of truth, nothing is merged or recomputed client-side.
    setFeatureFlags(state, action: PayloadAction<FeatureFlags>) {
      state.flags = action.payload;
    },
  },
});

export const { setFeatureFlags } = featureFlagsSlice.actions;
export const featureFlagsReducer = featureFlagsSlice.reducer;

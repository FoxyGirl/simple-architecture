import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { STATUS } from '~/constants';
import type { AnalyticsEvent, AnalyticsUserSummary } from '~/types/analytics';

import type { AnalyticsRegionStatus, AnalyticsState } from './types';

const EMPTY_STATE: AnalyticsState = {
  users: [],
  selectedUserId: null,
  events: [],
  usersStatus: STATUS.IDLE,
  eventsStatus: STATUS.IDLE,
};

const analyticsSlice = createSlice({
  name: 'analytics',
  // The store is the single source of truth for the viewer: a fresh app
  // holds no identities, no selection and two idle regions, and only the
  // viewer Tasks and the selection handler ever change it.
  initialState: EMPTY_STATE,
  reducers: {
    // The applied selection of the viewer: choosing an identity invalidates
    // the history of the previous one up front, so the Timeline can never
    // show another identity's events while the new history loads.
    setAnalyticsSelection(state, action: PayloadAction<string | null>) {
      state.selectedUserId = action.payload;
      state.events = [];
      state.eventsStatus = STATUS.IDLE;
    },
    // The Task reports the region status around its run; the payload writes
    // below settle their region to success themselves, so a stored payload
    // and its status can never disagree.
    setAnalyticsUsersStatus(
      state,
      action: PayloadAction<AnalyticsRegionStatus>,
    ) {
      state.usersStatus = action.payload;
    },
    setAnalyticsEventsStatus(
      state,
      action: PayloadAction<AnalyticsRegionStatus>,
    ) {
      state.eventsStatus = action.payload;
    },
    // Backend-synced state: the identity list and the history are stored
    // verbatim — the backend owns both, nothing is merged client-side. A
    // fresh payload replaces the region wholesale and settles it.
    setAnalyticsUsers(state, action: PayloadAction<AnalyticsUserSummary[]>) {
      state.users = action.payload;
      state.usersStatus = STATUS.SUCCESS;
    },
    setAnalyticsEvents(state, action: PayloadAction<AnalyticsEvent[]>) {
      state.events = action.payload;
      state.eventsStatus = STATUS.SUCCESS;
    },
  },
});

export const {
  setAnalyticsEvents,
  setAnalyticsEventsStatus,
  setAnalyticsSelection,
  setAnalyticsUsers,
  setAnalyticsUsersStatus,
} = analyticsSlice.actions;
export const analyticsReducer = analyticsSlice.reducer;

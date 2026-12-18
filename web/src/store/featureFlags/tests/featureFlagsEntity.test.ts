import { configureStore } from '@reduxjs/toolkit';
import { beforeEach, describe, expect, it } from 'vitest';

import { featureFlagsReducer, selectFeatureFlags, setFeatureFlags } from '..';
import { analyticsReducer } from '../../analytics';
import { favoritesReducer } from '../../favorites';
import { sessionReducer } from '../../session';
import { showsReducer } from '../../shows';
import { ticketPurchaseReducer } from '../../ticketPurchase';
import { ticketsReducer } from '../../tickets';

// A store owning the feature-flags entity: the Entity is independent of any
// other module, so its suite exercises it in isolation. The other reducers are
// mounted only because the RootState selectors are typed against the whole
// store shape.
const createTestStore = () =>
  configureStore({
    reducer: {
      favorites: favoritesReducer,
      featureFlags: featureFlagsReducer,
      session: sessionReducer,
      shows: showsReducer,
      analytics: analyticsReducer,
      ticketPurchase: ticketPurchaseReducer,
      tickets: ticketsReducer,
    },
  });

describe('feature-flags entity', () => {
  let store: ReturnType<typeof createTestStore>;

  beforeEach(() => {
    store = createTestStore();
  });

  it('starts with no fetched flag list', () => {
    expect(store.getState().featureFlags).toEqual({ flags: null });
    expect(selectFeatureFlags(store.getState())).toBeNull();
  });

  it('setFeatureFlags stores the backend payload verbatim', () => {
    const flags = {
      isNeonCardsEnabled: true,
      isShowDetailsEnabled: false,
    };

    store.dispatch(setFeatureFlags(flags));

    expect(selectFeatureFlags(store.getState())).toBe(flags);
  });

  it('a later payload replaces the previous list instead of merging into it', () => {
    store.dispatch(
      setFeatureFlags({ isNeonCardsEnabled: true, isShowDetailsEnabled: true }),
    );

    store.dispatch(setFeatureFlags({ isNeonCardsEnabled: false }));

    expect(selectFeatureFlags(store.getState())).toEqual({
      isNeonCardsEnabled: false,
    });
  });
});

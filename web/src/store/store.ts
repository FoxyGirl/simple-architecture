import { configureStore } from '@reduxjs/toolkit';

import { fromFavoritesParams } from '~/utils/favorites-state/fromFavoritesParams';
import { fromSearchParams } from '~/utils/search-state/fromSearchParams';

import { FAVORITES_PATH } from '~/constants';

import { analyticsReducer } from './analytics';
import { favoritesReducer, setFavoritesSelection } from './favorites';
import { featureFlagsReducer } from './featureFlags';
import { sessionReducer } from './session';
import { setShowsSelection, showsReducer } from './shows';
import { ticketPurchaseReducer } from './ticketPurchase';
import { ticketsReducer } from './tickets';

export const store = configureStore({
  reducer: {
    shows: showsReducer,
    favorites: favoritesReducer,
    session: sessionReducer,
    featureFlags: featureFlagsReducer,
    analytics: analyticsReducer,
    ticketPurchase: ticketPurchaseReducer,
    tickets: ticketsReducer,
  },
});

/**
 * The one URL read of the whole app: on boot (a reload or a deep link) the
 * store is born with the applied selection its mirror describes, before the
 * first render. From here on the store is the single source of truth — the
 * page mirror effects only ever write the mirror, and nothing reads it back.
 */
const hydrateSelectionFromUrl = (): void => {
  const { pathname, search } = window.location;

  if (pathname === FAVORITES_PATH) {
    store.dispatch(setFavoritesSelection(fromFavoritesParams(search)));

    return;
  }

  store.dispatch(setShowsSelection(fromSearchParams(search)));
};

hydrateSelectionFromUrl();

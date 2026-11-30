import { configureStore } from '@reduxjs/toolkit';

import { FAVORITES_PATH } from '~/constants';
import { fromFavoritesParams, fromSearchParams } from '~/utils';

import { favoritesReducer, setFavoritesSelection } from './favorites';
import { sessionReducer } from './session';
import { setShowsSelection, showsReducer } from './shows';
import { startUrlMirror, urlMirror } from './urlMirror';

export const store = configureStore({
  reducer: {
    shows: showsReducer,
    favorites: favoritesReducer,
    session: sessionReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(urlMirror.middleware),
});

/**
 * The one URL read of the whole app: on boot (a reload or a deep link) the
 * store is born with the applied selection its mirror describes, before the
 * first render. From here on the store is the single source of truth — the
 * URL mirror listener only ever writes the mirror, and nothing reads it back.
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

// The mirror listeners start after the hydration dispatch, so a boot never
// rewrites the URL it was just born from.
startUrlMirror();

import { createListenerMiddleware } from '@reduxjs/toolkit';

import { FAVORITES_PATH, HOME_PATH } from '~/constants';
import { toFavoritesParams, toSearchParams } from '~/utils';

import { setFavoritesSelection } from './favorites';
import { setShowsSelection } from './shows';

/**
 * The URL mirror of the applied selection: a listener middleware that
 * rewrites the query string with `history.replaceState` after every
 * selection change — no history entry is created and nothing navigates, the
 * address bar follows the store, never the other way round. Each listener is
 * route-guarded, so a selection change can only ever rewrite the URL of the
 * route that owns it. The favorites reset (`clearFavorites`) is deliberately
 * not mirrored: it runs on sign-in, logout and a failed boot restore —
 * moments that own no mirror and must never touch the address bar.
 */
export const urlMirror = createListenerMiddleware();

/**
 * Attaches the listeners. The store calls this once after its boot
 * hydration, so the hydration dispatch itself never rewrites the URL the
 * store was just born from; the first mirror write belongs to the
 * initial-restore Tasks, exactly like every selection change after them.
 * The mirror stays write-only: nothing in the app reads it back.
 */
export const startUrlMirror = (): void => {
  urlMirror.startListening({
    actionCreator: setShowsSelection,
    effect: (action) => {
      const { pathname } = window.location;

      if (pathname !== HOME_PATH) return;

      window.history.replaceState(
        null,
        '',
        `${pathname}${toSearchParams(action.payload)}`,
      );
    },
  });

  urlMirror.startListening({
    actionCreator: setFavoritesSelection,
    effect: (action) => {
      const { pathname } = window.location;

      if (pathname !== FAVORITES_PATH) return;

      window.history.replaceState(
        null,
        '',
        `${pathname}${toFavoritesParams(action.payload)}`,
      );
    },
  });
};

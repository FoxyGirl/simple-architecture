import { configureStore } from '@reduxjs/toolkit';

import { favoritesReducer } from './favorites';
import { searchReducer } from './search';
import { sessionReducer } from './session';
import { showsReducer } from './shows';

export const store = configureStore({
  reducer: {
    search: searchReducer,
    shows: showsReducer,
    favorites: favoritesReducer,
    session: sessionReducer,
  },
});

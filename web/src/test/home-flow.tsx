import { act, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

import { store } from '~/store';
import { setSession } from '~/store/session';
import {
  setShowsError,
  setShowsGenres,
  setShowsGenresError,
  setShowsResult,
  setShowsSelection,
} from '~/store/shows';

import type { GenresResponse, SearchPage, Show } from '~/types/show';
import { IDLE_SEARCH_STATE } from '~/utils/search-state/idleSearchState';
import type { SearchState } from '~/utils/search-state/types';

import { HomePage } from '../modules/shows/routes/HomePage';

// Shared helpers for the HomePage server-driven search-flow test suites.
// NOTE: favorites mocking lives in the suites themselves — vi.mock does not
// hoist inside this helper, so a registration here would run too late.

// Mirrors DEBOUNCE_MS in the search-field presenter.
const DEBOUNCE_MS = 800;

const show = (id: number, name: string, genres = ['Drama']): Show =>
  ({ id, name, genres }) as Show;

const envelope = (over: Partial<SearchPage> = {}): SearchPage => ({
  shows: [],
  page: 1,
  pageCount: 1,
  totalCount: 0,
  ...over,
});

// Six shows over two pages; the genre list arrives from its own endpoint.
export const page1 = envelope({
  shows: [show(1, 'Show One'), show(2, 'Show Two'), show(3, 'Show Three')],
  totalCount: 6,
  pageCount: 2,
});

export const page2 = envelope({
  shows: [show(4, 'Show Four'), show(5, 'Show Five'), show(6, 'Show Six')],
  page: 2,
  totalCount: 6,
  pageCount: 2,
});

// What the backend returns for the "Comedy" genre of the same query.
export const comedyPage = envelope({
  shows: [show(10, 'Comedy Only')],
  totalCount: 1,
});

// The genre list the backend serves for the shared query.
export const officeGenres: GenresResponse = { genres: ['Comedy', 'Drama'] };

const input = () =>
  screen.getByRole('textbox', { name: 'Search for TV shows' });

export const chip = (name: string) => screen.getByRole('button', { name });
export const arrow = (name: string) => screen.getByRole('button', { name });
export const card = (name: string) => screen.getByRole('heading', { name });

export const typeQuery = (value: string) => {
  fireEvent.change(input(), { target: { value } });
};

// Runs the debounce and flushes the resolved request promises.
export const settle = async () => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(DEBOUNCE_MS);
  });
};

const flush = async () => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0);
  });
};

export const click = async (element: HTMLElement) => {
  fireEvent.click(element);
  await flush();
};

// Renders HomePage against the application store the Tasks dispatch into; the
// reset empties the result and genres regions and seeds the selection to
// mount with — the store is the single source of truth.
export const renderHomePage = (selection: SearchState = IDLE_SEARCH_STATE) => {
  store.dispatch(setShowsResult(envelope()));
  store.dispatch(setShowsGenres([]));
  store.dispatch(setShowsSelection(selection));
  store.dispatch(setShowsError(null));
  store.dispatch(setShowsGenresError(null));
  // The favorites aspect is a signed-in feature; the suites that drive it
  // render the signed-in user the auth Task would have restored.
  store.dispatch(setSession({ email: 'ada@example.com' }));

  return remountHomePage();
};

// A navigation within the running app: the Entity survives the remount.
export const remountHomePage = () =>
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/']}>
        <HomePage />
      </MemoryRouter>
    </Provider>,
  );

// The Entity's current result region, straight from the store the Presenter reads.
export const storedPage = () => store.getState().shows.result;

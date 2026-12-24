import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';

import { store } from '~/store';

import { LocationProbe } from '~/test/location-probe';
import { Routes } from '..';

// Shared render helpers for the Routes guard suites: the Routes component
// renders bare route guards (no router of its own), so the suite supplies
// the MemoryRouter and the store around it.
export const renderAt = (entry: string) =>
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[entry]}>
        <LocationProbe />
        <Routes />
      </MemoryRouter>
    </Provider>,
  );

export const location = () => screen.getByTestId('location').textContent ?? '';

export const homeHeading = () =>
  screen.queryByRole('heading', { name: 'Discover your next obsession.' });

export const favoritesHeading = () =>
  screen.queryByRole('heading', { name: 'Favorites' });

export const signInHeading = () =>
  screen.queryByRole('heading', { name: 'Sign in' });

export const adminHeading = () =>
  screen.queryByRole('heading', { name: 'Feature flags' });

export const analyticsHeading = () =>
  screen.queryByRole('heading', { name: 'Analytics' });

export const analyticsTicketsHeading = () =>
  screen.queryByRole('heading', { name: 'Tickets Analytics' });

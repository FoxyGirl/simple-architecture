import { cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';

import { store } from '~/store';
import { setFeatureFlags } from '~/store/featureFlags';

import { AdminPage } from '..';

// The AdminPage always renders below the App account bar and only mounts for
// a signed-in session (the route guard owns that decision), so its suites
// provide the Provider and the fetched Entity state directly.
export const renderAdminPage = () =>
  render(
    <Provider store={store}>
      <AdminPage />
    </Provider>,
  );

export const resetAdminPage = () => {
  store.dispatch(setFeatureFlags({}));
  cleanup();
};

export const heading = () =>
  screen.findByRole('heading', { name: 'Feature flags' });

export const checkbox = (name: string) =>
  screen.getByRole('checkbox', { name });

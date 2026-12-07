import { cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';

import { store } from '~/store';
import { setFeatureFlags } from '~/store/featureFlags';
import { clearSession, setSession } from '~/store/session';

import { AdminPage } from '..';

// The AdminPage always renders below the App account bar and only mounts for
// a signed-in session (the route guard owns that decision), so its suites
// provide the Provider, the session and the fetched Entity state directly.
export const renderAdminPage = (email: string | null = 'ada@example.com') => {
  store.dispatch(email === null ? clearSession() : setSession({ email }));

  return render(
    <Provider store={store}>
      <AdminPage />
    </Provider>,
  );
};

export const resetAdminPage = () => {
  store.dispatch(clearSession());
  store.dispatch(setFeatureFlags({}));
  cleanup();
};

export const heading = () =>
  screen.findByRole('heading', { name: 'Feature flags' });

export const checkbox = (name: string) =>
  screen.getByRole('checkbox', { name });

export const deleteButton = (name: string) =>
  screen.getByRole('button', { name: `Delete ${name}` });

import { cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { store } from '~/store';
import { setAnalyticsUsers } from '~/store/analytics';

import { UserListPanel } from '../UserListPanel';

// The panel states are driven by the props the page presenter prepares.
describe('UserListPanel states', () => {
  beforeEach(() => {
    store.dispatch(setAnalyticsUsers([]));
  });

  afterEach(cleanup);

  const setup = (
    over: Partial<React.ComponentProps<typeof UserListPanel>> = {},
  ) =>
    render(
      <Provider store={store}>
        <UserListPanel
          isUsersLoading={false}
          isUsersError={false}
          usersErrorMessage={null}
          onSelectUser={() => undefined}
          {...over}
        />
      </Provider>,
    );

  it('renders the loading state', () => {
    setup({ isUsersLoading: true });

    expect(screen.getByRole('status')).toBeVisible();
  });

  it('renders the error state with the prepared message', () => {
    setup({ isUsersError: true, usersErrorMessage: 'offline' });

    expect(screen.getByRole('alert')).toHaveTextContent('offline');
  });

  it('renders the empty state', () => {
    setup();

    expect(screen.getByText(/No identities/)).toBeVisible();
  });
});

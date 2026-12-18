import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { store } from '~/store';
import { setAnalyticsSelection, setAnalyticsUsers } from '~/store/analytics';

import type { AnalyticsUserSummary } from '~/types/analytics';

import { ANALYTICS_USER_KIND, type AnalyticsUserKind } from '~/constants';

import { UserListPanel } from '../UserListPanel';

const at = (h: number, m: number, s: number): number =>
  new Date(2026, 11, 11, h, m, s).getTime();

const summary = (
  id: string,
  kind: AnalyticsUserKind,
  eventCount: number,
  lastEventAt: number,
): AnalyticsUserSummary => ({ id, kind, label: id, eventCount, lastEventAt });

const USERS: AnalyticsUserSummary[] = [
  summary('admin@test.dev', ANALYTICS_USER_KIND.USER, 128, at(12, 4, 33)),
  summary('user@test.dev', ANALYTICS_USER_KIND.USER, 42, at(11, 47, 2)),
  summary('7f3ae2c1-4b8d', ANALYTICS_USER_KIND.ANONYMOUS, 17, at(12, 3, 58)),
  summary('9c02fb77-ea31', ANALYTICS_USER_KIND.ANONYMOUS, 8, at(11, 22, 40)),
];

// The panel View is exercised through the real store: its presenter reads the
// identity list and the applied selection from the Entity.
const setup = (
  over: Partial<React.ComponentProps<typeof UserListPanel>> = {},
) => {
  const onSelectUser = vi.fn();

  render(
    <Provider store={store}>
      <UserListPanel
        isUsersLoading={false}
        isUsersError={false}
        usersErrorMessage={null}
        onSelectUser={onSelectUser}
        {...over}
      />
    </Provider>,
  );

  return { onSelectUser };
};

describe('UserListPanel', () => {
  beforeEach(() => {
    store.dispatch(setAnalyticsUsers(USERS));
    store.dispatch(setAnalyticsSelection(null));
  });

  afterEach(cleanup);

  it('lists users and the anonymous group with counts and last activity', () => {
    setup();

    expect(screen.getByText('admin@test.dev')).toBeVisible();
    expect(screen.getByText('128 events · last 12:04:33')).toBeVisible();
    expect(screen.getByText('42 events · last 11:47:02')).toBeVisible();
    expect(screen.getByRole('button', { name: /Anonymous/ })).toBeVisible();
    expect(screen.getByText('7f3ae2c1-4b8d')).toBeVisible();
    expect(screen.getByText('17 events · last 12:03:58')).toBeVisible();
  });

  it('selects an entry through the prepared handler', () => {
    const { onSelectUser } = setup();

    fireEvent.click(screen.getByRole('button', { name: /user@test.dev/ }));

    expect(onSelectUser).toHaveBeenCalledWith('user@test.dev');
  });

  it('marks the selected entry', () => {
    store.dispatch(setAnalyticsSelection('admin@test.dev'));
    setup();

    expect(
      screen.getByRole('button', { name: /admin@test.dev/ }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('button', { name: /user@test.dev/ }),
    ).toHaveAttribute('aria-pressed', 'false');
  });

  it('collapses and expands the anonymous group', () => {
    setup();

    const group = screen.getByRole('button', { name: /Anonymous/ });
    expect(screen.getByText('7f3ae2c1-4b8d')).toBeVisible();

    fireEvent.click(group);
    expect(screen.queryByText('7f3ae2c1-4b8d')).not.toBeInTheDocument();

    fireEvent.click(group);
    expect(screen.getByText('7f3ae2c1-4b8d')).toBeVisible();
  });
});

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ANALYTICS_EVENT } from '~/libs/analytics';
import { requestJson } from '~/libs/api';

import { store } from '~/store';
import { clearSession } from '~/store/session';

import type { AnalyticsEvent, AnalyticsUserSummary } from '~/types/analytics';

import { ANALYTICS_USER_KIND } from '~/constants';

import { stubAnalyticsApi } from '~/test/analytics-api-mock';
import { AnalyticsPage } from '../AnalyticsPage';

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();
  return { ...actual, requestJson: vi.fn() };
});

vi.mock('~/libs/analytics', async (importOriginal) => {
  const factory = (await import('~/test/analytics-mock')).analyticsSpiesFactory;
  return factory(importOriginal);
});

const api = vi.mocked(requestJson);

const at = (h: number, m: number, s: number): number =>
  new Date(2026, 11, 11, h, m, s).getTime();

const USERS: AnalyticsUserSummary[] = [
  {
    id: 'admin@test.dev',
    kind: ANALYTICS_USER_KIND.USER,
    label: 'admin@test.dev',
    eventCount: 2,
    lastEventAt: at(12, 4, 0),
  },
];

const EVENTS: AnalyticsEvent[] = [
  {
    id: 'e1',
    userId: 'admin@test.dev',
    userKind: ANALYTICS_USER_KIND.USER,
    name: ANALYTICS_EVENT.SEARCH_SUBMIT,
    payload: { query: 'breaking bad' },
    timestamp: at(10, 3, 31),
  },
  {
    id: 'e2',
    userId: 'admin@test.dev',
    userKind: ANALYTICS_USER_KIND.USER,
    name: ANALYTICS_EVENT.PAGE_VIEW,
    payload: { path: '/favorites' },
    timestamp: at(10, 4, 0),
  },
];

describe('AnalyticsPage filtered timeline counts', () => {
  beforeEach(() => {
    api.mockReset();
    store.dispatch(clearSession());
  });

  afterEach(cleanup);

  it('keeps the identity-list totals while the Timeline filter narrows', async () => {
    stubAnalyticsApi(api, { users: () => USERS, history: () => EVENTS });

    render(
      <Provider store={store}>
        <AnalyticsPage />
      </Provider>,
    );

    fireEvent.click(await screen.findByRole('button', { name: /admin@test/ }));
    expect(
      await screen.findByText('Performed a search: "breaking bad"'),
    ).toBeVisible();
    expect(screen.getByText('2 events · last 12:04:00')).toBeVisible();

    const chips = screen.getByRole('group', { name: 'Event kinds' });
    fireEvent.click(within(chips).getByRole('button', { name: 'Search' }));

    expect(screen.getByText('2 events · last 12:04:00')).toBeVisible();
    expect(screen.getByText('1 event · signed-in user')).toBeVisible();
    expect(
      screen.getByText('Performed a search: "breaking bad"'),
    ).toBeVisible();
    expect(
      screen.queryByText('Opened the page /favorites'),
    ).not.toBeInTheDocument();
  });
});

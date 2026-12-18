import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as analytics from '~/libs/analytics';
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

const USERS: AnalyticsUserSummary[] = [
  {
    id: 'admin@test.dev',
    kind: ANALYTICS_USER_KIND.USER,
    label: 'admin@test.dev',
    eventCount: 2,
    lastEventAt: new Date(2026, 11, 11, 12, 4, 33).getTime(),
  },
  {
    id: '7f3ae2c1-4b8d',
    kind: ANALYTICS_USER_KIND.ANONYMOUS,
    label: '7f3ae2c1-4b8d',
    eventCount: 1,
    lastEventAt: new Date(2026, 11, 11, 12, 3, 58).getTime(),
  },
];

const EVENTS: AnalyticsEvent[] = [
  {
    id: 'e1',
    userId: 'admin@test.dev',
    userKind: ANALYTICS_USER_KIND.USER,
    name: ANALYTICS_EVENT.SEARCH_SUBMIT,
    payload: { query: 'breaking bad' },
    timestamp: new Date(2026, 11, 11, 10, 3, 31).getTime(),
  },
];

// The whole page against the stubbed viewer endpoints: the list renders from
// the ingest data, selecting an entry loads and renders its history.
describe('AnalyticsPage view', () => {
  beforeEach(() => {
    api.mockReset();
    vi.mocked(analytics.trackAnalyticsUserSelect).mockClear();
    store.dispatch(clearSession());
  });

  afterEach(cleanup);

  it('renders the identity list with the anonymous group', async () => {
    stubAnalyticsApi(api, { users: () => USERS });

    render(
      <Provider store={store}>
        <AnalyticsPage />
      </Provider>,
    );

    expect(await screen.findByText('admin@test.dev')).toBeVisible();
    expect(screen.getByText('2 events · last 12:04:33')).toBeVisible();
    expect(screen.getByRole('button', { name: /Anonymous/ })).toBeVisible();
    expect(screen.getByText('7f3ae2c1-4b8d')).toBeVisible();
    expect(screen.getByText(/Select an identity/)).toBeVisible();
  });

  it('loads and renders the history of a clicked entry', async () => {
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
    expect(screen.getByText('10:03:31')).toBeVisible();
    expect(analytics.trackAnalyticsUserSelect).toHaveBeenCalledWith(
      'admin@test.dev',
    );
  });
});

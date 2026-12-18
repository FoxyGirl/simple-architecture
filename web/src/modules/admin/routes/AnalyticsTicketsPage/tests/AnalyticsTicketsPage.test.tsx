import { cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/api';

import { store } from '~/store';

import { FUNNEL_OK, stubFunnelApi } from '../logic/tasks/tests/helpers';

import { AnalyticsTicketsPage } from '../AnalyticsTicketsPage';

vi.mock('~/libs/featureFlags', () => ({
  useFeatureFlag: vi.fn(() => true),
}));

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();
  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

const renderPage = () =>
  render(
    <Provider store={store}>
      <MemoryRouter>
        <AnalyticsTicketsPage />
      </MemoryRouter>
    </Provider>,
  );

describe('AnalyticsTicketsPage view', () => {
  beforeEach(() => {
    api.mockReset();
  });

  afterEach(cleanup);

  it('renders the stubbed funnel stages, outcomes and stop reasons', async () => {
    stubFunnelApi(api, () => FUNNEL_OK);

    renderPage();

    expect(
      screen.getByRole('heading', { name: 'Tickets Analytics' }),
    ).toBeVisible();
    expect(
      screen.getByRole('link', { name: /Back to Analytics/ }),
    ).toHaveAttribute('href', '/analytics');

    expect(await screen.findAllByText('Flow started')).toHaveLength(2);
    expect(screen.getByText('12 attempts · 9 identities')).toBeVisible();
    expect(screen.getByText('100% of started')).toBeVisible();
    expect(screen.getByText('Payment declined')).toBeVisible();
    expect(screen.getByText('guest sign-in detours')).toBeVisible();
  });
});

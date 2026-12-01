import { act, cleanup, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '~/api/errors';
import { requestJson } from '~/api/request';
import { apiCalls } from '~/test/api-mock';
import { stubAdminApi } from '~/test/admin-api-mock';

import { checkbox, renderAdminPage, resetAdminPage } from './adminPageHarness';

vi.mock('~/api/request', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/api/request')>();
  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

describe('AdminPage', () => {
  beforeEach(() => {
    api.mockReset();
    resetAdminPage();
  });

  afterEach(cleanup);

  it('shows a loading state, then one row per fetched flag with its state', async () => {
    let resolveFlags!: (flags: Record<string, boolean>) => void;
    const pending = new Promise<Record<string, boolean>>((resolve) => {
      resolveFlags = resolve;
    });

    stubAdminApi(api, { featureFlags: () => pending });

    renderAdminPage();

    expect(screen.getByRole('status')).toHaveTextContent(
      'Loading feature flags',
    );
    expect(screen.queryByRole('checkbox')).toBeNull();

    await act(async () =>
      resolveFlags({ isNeonCardsEnabled: true, isShowDetailsEnabled: false }),
    );

    expect(await screen.findByText('isNeonCardsEnabled')).toBeVisible();
    expect(checkbox('isNeonCardsEnabled')).toBeChecked();
    expect(checkbox('isShowDetailsEnabled')).not.toBeChecked();
    expect(
      apiCalls(api).filter(
        (call) => call.path === '/api/feature-flags' && call.method === 'GET',
      ),
    ).toHaveLength(1);
  });

  it('renders the fetch failure as an error state', async () => {
    stubAdminApi(api, {
      featureFlags: () => {
        throw new ApiError('Feature flags unavailable', 500);
      },
    });

    renderAdminPage();

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent("Couldn't load feature flags");
    expect(alert).toHaveTextContent('Feature flags unavailable');
    expect(screen.queryByRole('checkbox')).toBeNull();
  });
});

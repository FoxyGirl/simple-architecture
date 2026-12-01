import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '~/api/errors';
import { requestJson } from '~/api/request';
import { notify } from '~/notification';
import { apiCalls } from '~/test/api-mock';
import { stubAdminApi } from '~/test/admin-api-mock';

import { checkbox, renderAdminPage, resetAdminPage } from './adminPageHarness';

vi.mock('~/api/request', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/api/request')>();
  return { ...actual, requestJson: vi.fn() };
});
vi.mock('~/notification', () => ({
  notify: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
}));

const api = vi.mocked(requestJson);

const FLAGS = { isNeonCardsEnabled: true, isShowDetailsEnabled: true };

describe('AdminPage flag toggles', () => {
  beforeEach(() => {
    api.mockReset();
    vi.mocked(notify.error).mockClear();
    resetAdminPage();
  });

  afterEach(cleanup);

  it('PATCHes the opposite value and updates from the returned full object', async () => {
    const updated = { isNeonCardsEnabled: false, isShowDetailsEnabled: true };

    stubAdminApi(api, {
      featureFlags: () => FLAGS,
      toggleFeatureFlag: () => updated,
    });

    renderAdminPage();

    const toggle = await screen.findByRole('checkbox', {
      name: 'isNeonCardsEnabled',
    });
    expect(toggle).toBeChecked();

    fireEvent.click(toggle);

    await waitFor(() =>
      expect(checkbox('isNeonCardsEnabled')).not.toBeChecked(),
    );

    expect(apiCalls(api).filter((call) => call.method === 'PATCH')).toEqual([
      expect.objectContaining({
        path: '/api/feature-flags/isNeonCardsEnabled',
        body: { value: false },
      }),
    ]);
    expect(
      apiCalls(api).filter(
        (call) => call.path === '/api/feature-flags' && call.method === 'GET',
      ),
    ).toHaveLength(1);
  });

  it('surfaces a failed toggle and keeps the server-side value', async () => {
    stubAdminApi(api, {
      featureFlags: () => FLAGS,
      toggleFeatureFlag: () => {
        throw new ApiError('Feature flag not found', 404);
      },
    });

    renderAdminPage();

    const toggle = await screen.findByRole('checkbox', {
      name: 'isNeonCardsEnabled',
    });

    fireEvent.click(toggle);

    await waitFor(() =>
      expect(notify.error).toHaveBeenCalledWith('Feature flag not found'),
    );
    expect(checkbox('isNeonCardsEnabled')).toBeChecked();
  });
});

import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '~/api/errors';
import { requestJson } from '~/api/request';
import { notify } from '~/notification';
import { apiCalls } from '~/test/api-mock';
import { stubAdminApi } from '~/test/admin-api-mock';

import { renderAdminPage, resetAdminPage } from './adminPageHarness';

vi.mock('~/api/request', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/api/request')>();
  return { ...actual, requestJson: vi.fn() };
});
vi.mock('~/notification', () => ({
  notify: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
}));

const api = vi.mocked(requestJson);

const FLAGS = { isNeonCardsEnabled: true, isShowDetailsEnabled: false };
const ADMIN_EMAIL = '!23admin@example.com';
const DIALOG_NAME = 'Delete isNeonCardsEnabled';

const openDialog = async () => {
  fireEvent.click(
    await screen.findByRole('button', { name: 'Delete isNeonCardsEnabled' }),
  );

  return screen.findByRole('dialog', { name: DIALOG_NAME });
};

const confirmDelete = (dialog: HTMLElement) =>
  fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

describe('AdminPage confirmed delete', () => {
  beforeEach(() => {
    api.mockReset();
    vi.unstubAllEnvs();
    vi.mocked(notify.error).mockClear();
    resetAdminPage();
  });

  afterEach(cleanup);

  it('sends DELETE, closes the dialog and removes the flag', async () => {
    vi.stubEnv('VITE_ADMIN_EMAIL', ADMIN_EMAIL);
    stubAdminApi(api, {
      featureFlags: () => FLAGS,
      deleteFeatureFlag: () => ({ isShowDetailsEnabled: false }),
    });

    renderAdminPage(ADMIN_EMAIL);

    confirmDelete(await openDialog());

    await waitFor(() =>
      expect(screen.queryByText('isNeonCardsEnabled')).toBeNull(),
    );
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(apiCalls(api).filter((call) => call.method === 'DELETE')).toEqual([
      expect.objectContaining({
        path: '/api/feature-flags/isNeonCardsEnabled',
      }),
    ]);
  });

  it('closes, surfaces a failed delete and keeps the flag listed', async () => {
    vi.stubEnv('VITE_ADMIN_EMAIL', ADMIN_EMAIL);
    stubAdminApi(api, {
      featureFlags: () => FLAGS,
      deleteFeatureFlag: () => {
        throw new ApiError('Feature flag not found', 404);
      },
    });

    renderAdminPage(ADMIN_EMAIL);

    confirmDelete(await openDialog());

    await waitFor(() =>
      expect(notify.error).toHaveBeenCalledWith('Feature flag not found'),
    );
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText('isNeonCardsEnabled')).toBeVisible();
  });
});

import { cleanup, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/apiClient';
import { notify } from '~/notification';
import { stubAdminApi } from '~/test/admin-api-mock';

import { renderAdminPage, resetAdminPage } from './adminPageHarness';

vi.mock('~/libs/apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/apiClient')>();
  return { ...actual, requestJson: vi.fn() };
});
vi.mock('~/notification', () => ({
  notify: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
}));

const api = vi.mocked(requestJson);

const FLAGS = { isNeonCardsEnabled: true, isShowDetailsEnabled: false };
const ADMIN_EMAIL = '!23admin@example.com';

describe('AdminPage admin controls', () => {
  beforeEach(() => {
    api.mockReset();
    vi.unstubAllEnvs();
    vi.mocked(notify.error).mockClear();
    resetAdminPage();
  });

  afterEach(cleanup);

  it('shows a delete button per row and the creation form to the admin', async () => {
    vi.stubEnv('VITE_ADMIN_EMAIL', ADMIN_EMAIL);
    stubAdminApi(api, { featureFlags: () => FLAGS });

    renderAdminPage(ADMIN_EMAIL);

    expect(
      await screen.findByRole('button', {
        name: 'Delete isNeonCardsEnabled',
      }),
    ).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Delete isShowDetailsEnabled' }),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'Create flag' })).toBeVisible();
    expect(screen.getByRole('textbox', { name: 'Flag name' })).toBeVisible();
  });

  it('hides the admin controls from a non-admin while keeping the toggles', async () => {
    vi.stubEnv('VITE_ADMIN_EMAIL', ADMIN_EMAIL);
    stubAdminApi(api, { featureFlags: () => FLAGS });

    renderAdminPage('ada@example.com');

    expect(
      await screen.findByRole('checkbox', { name: 'isNeonCardsEnabled' }),
    ).toBeVisible();
    expect(screen.queryByRole('button', { name: /^Delete / })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Create flag' })).toBeNull();
    expect(screen.queryByRole('textbox', { name: 'Flag name' })).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

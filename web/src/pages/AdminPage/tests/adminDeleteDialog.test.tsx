import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/apiClient';
import { apiCalls } from '~/test/api-mock';
import { stubAdminApi } from '~/test/admin-api-mock';

import {
  deleteButton,
  renderAdminPage,
  resetAdminPage,
} from './adminPageHarness';

vi.mock('~/libs/apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/apiClient')>();
  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

const FLAGS = { isNeonCardsEnabled: true, isShowDetailsEnabled: false };
const ADMIN_EMAIL = '!23admin@example.com';
const DIALOG_NAME = 'Delete isNeonCardsEnabled';

const deleteCalls = () =>
  apiCalls(api).filter((call) => call.method === 'DELETE');

describe('AdminPage delete confirmation', () => {
  beforeEach(() => {
    api.mockReset();
    vi.unstubAllEnvs();
    resetAdminPage();
  });

  afterEach(cleanup);

  it('opens a dialog naming the flag and sends no DELETE yet', async () => {
    vi.stubEnv('VITE_ADMIN_EMAIL', ADMIN_EMAIL);
    stubAdminApi(api, { featureFlags: () => FLAGS });

    renderAdminPage(ADMIN_EMAIL);

    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Delete isNeonCardsEnabled',
      }),
    );

    const dialog = await screen.findByRole('dialog', { name: DIALOG_NAME });

    expect(dialog).toHaveTextContent('Delete isNeonCardsEnabled?');
    expect(deleteCalls()).toHaveLength(0);
  });

  it('closes on Cancel, Close, Escape and the backdrop without deleting', async () => {
    vi.stubEnv('VITE_ADMIN_EMAIL', ADMIN_EMAIL);
    stubAdminApi(api, { featureFlags: () => FLAGS });

    renderAdminPage(ADMIN_EMAIL);
    await screen.findByText('isNeonCardsEnabled');

    const openDialog = async () => {
      fireEvent.click(deleteButton('isNeonCardsEnabled'));
      return screen.findByRole('dialog', { name: DIALOG_NAME });
    };

    await openDialog();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).toBeNull();

    await openDialog();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();

    await openDialog();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();

    const dialog = await openDialog();
    fireEvent.click(dialog.parentElement as Element);
    expect(screen.queryByRole('dialog')).toBeNull();

    expect(screen.getByText('isNeonCardsEnabled')).toBeVisible();
    expect(deleteCalls()).toHaveLength(0);
  });
});

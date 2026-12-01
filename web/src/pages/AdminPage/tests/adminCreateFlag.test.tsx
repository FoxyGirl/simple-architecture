import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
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

describe('AdminPage flag creation', () => {
  beforeEach(() => {
    api.mockReset();
    vi.unstubAllEnvs();
    vi.mocked(notify.error).mockClear();
    resetAdminPage();
  });

  afterEach(cleanup);

  it('creates a flag from the form, resets it and shows the new row', async () => {
    vi.stubEnv('VITE_ADMIN_EMAIL', ADMIN_EMAIL);
    stubAdminApi(api, {
      featureFlags: () => FLAGS,
      createFeatureFlag: () => ({
        isNeonCardsEnabled: true,
        isShowDetailsEnabled: false,
        isNewEnabled: true,
      }),
    });

    renderAdminPage(ADMIN_EMAIL);

    const nameInput = await screen.findByRole('textbox', { name: 'Flag name' });
    fireEvent.change(nameInput, { target: { value: '  isNewEnabled  ' } });
    fireEvent.click(screen.getByRole('checkbox', { name: 'Initial value' }));
    fireEvent.click(screen.getByRole('button', { name: 'Create flag' }));

    await waitFor(() => expect(screen.getByText('isNewEnabled')).toBeVisible());
    expect(apiCalls(api).filter((call) => call.method === 'POST')).toEqual([
      expect.objectContaining({
        path: '/api/feature-flags',
        body: { name: 'isNewEnabled', value: true },
      }),
    ]);
    expect(nameInput).toHaveValue('');
    expect(
      screen.getByRole('checkbox', { name: 'Initial value' }),
    ).not.toBeChecked();
  });

  it('surfaces a duplicate name and leaves the list unchanged', async () => {
    vi.stubEnv('VITE_ADMIN_EMAIL', ADMIN_EMAIL);
    stubAdminApi(api, {
      featureFlags: () => FLAGS,
      createFeatureFlag: () => {
        throw new ApiError(
          'Feature flag "isNeonCardsEnabled" already exists',
          409,
        );
      },
    });

    renderAdminPage(ADMIN_EMAIL);

    const nameInput = await screen.findByRole('textbox', { name: 'Flag name' });
    fireEvent.change(nameInput, {
      target: { value: 'isNeonCardsEnabled' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create flag' }));

    await waitFor(() =>
      expect(notify.error).toHaveBeenCalledWith(
        'Feature flag "isNeonCardsEnabled" already exists',
      ),
    );
    expect(screen.getByText('isNeonCardsEnabled')).toBeVisible();
    expect(nameInput).toHaveValue('isNeonCardsEnabled');
  });

  it('prevents submitting an empty or whitespace-only name', async () => {
    vi.stubEnv('VITE_ADMIN_EMAIL', ADMIN_EMAIL);
    stubAdminApi(api, { featureFlags: () => FLAGS });

    renderAdminPage(ADMIN_EMAIL);

    const nameInput = await screen.findByRole('textbox', { name: 'Flag name' });
    const submit = screen.getByRole('button', { name: 'Create flag' });

    expect(submit).toBeDisabled();

    fireEvent.change(nameInput, { target: { value: '   ' } });
    expect(submit).toBeDisabled();

    fireEvent.click(submit);
    expect(apiCalls(api).filter((call) => call.method === 'POST')).toHaveLength(
      0,
    );
  });
});

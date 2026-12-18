import { expect, test } from '@playwright/test';

import { ADMIN_EMAIL } from './admin-email.js';
import { signIn, signedIn } from './auth-helpers';

const flagCheckbox = (page, name) =>
  page.getByRole('checkbox', { name, exact: true });

test('an admin creates, deletes and cannot duplicate flags', async ({
  page,
}) => {
  const email = ADMIN_EMAIL;

  await page.goto('/');
  await signIn(page, email);
  await signedIn(page, email);

  await page.goto('/admin-panel');

  await expect(
    page.getByRole('heading', { name: 'Feature flags' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Create flag' })).toBeVisible();

  const name = 'e2eAdminFlag' + Date.now();
  const nameInput = page.getByRole('textbox', { name: 'Flag name' });

  await nameInput.fill(name);
  await page.getByRole('checkbox', { name: 'Initial value' }).check();
  await page.getByRole('button', { name: 'Create flag' }).click();

  await expect(page.getByText(name, { exact: true })).toBeVisible();
  await expect(flagCheckbox(page, name)).toBeChecked();
  await expect(nameInput).toHaveValue('');

  await page.getByRole('button', { name: 'Delete ' + name }).click();

  const dialog = page.getByRole('dialog', { name: `Delete ${name}` });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText(`Delete ${name}?`);

  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByText(name, { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Delete ' + name }).click();
  await expect(
    page.getByRole('dialog', { name: `Delete ${name}` }),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByText(name, { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Delete ' + name }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Delete', exact: true })
    .click();
  await expect(page.getByText(name, { exact: true })).toHaveCount(0);

  await nameInput.fill('isNeonCardsEnabled');
  await page.getByRole('button', { name: 'Create flag' }).click();
  await expect(
    page.getByText('Feature flag "isNeonCardsEnabled" already exists'),
  ).toBeVisible();
  await expect(
    page.getByText('isNeonCardsEnabled', { exact: true }),
  ).toHaveCount(1);
});

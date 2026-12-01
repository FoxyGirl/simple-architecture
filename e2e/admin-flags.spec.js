import { expect, test } from '@playwright/test';

import { signIn, signInHeading, signedIn } from './auth-helpers';

const flagCheckbox = (page, name) =>
  page.getByRole('checkbox', { name, exact: true });

test('a signed-out admin panel visit redirects to the sign-in page', async ({
  page,
}) => {
  await page.goto('/admin-panel');

  await expect(page).toHaveURL(/\/login$/);
  await expect(signInHeading(page)).toBeVisible();
});

test('a signed-in user sees the flags and can toggle one', async ({ page }) => {
  const email = 'admin-panel-viewer@example.com';

  await page.goto('/');
  await signIn(page, email);
  await signedIn(page, email);

  await page.goto('/admin-panel');

  await expect(
    page.getByRole('heading', { name: 'Feature flags' }),
  ).toBeVisible();
  await expect(
    page.getByText('isNeonCardsEnabled', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('isShowDetailsEnabled', { exact: true }),
  ).toBeVisible();

  const neon = flagCheckbox(page, 'isNeonCardsEnabled');
  const initial = await neon.isChecked();

  await neon.click();
  await expect(neon).toBeChecked({ checked: !initial });

  await page.reload();
  const restored = flagCheckbox(page, 'isNeonCardsEnabled');
  await expect(restored).toBeChecked({ checked: !initial });

  await restored.click();
  await expect(restored).toBeChecked({ checked: initial });
});

test('a signed-in non-admin sees no admin controls', async ({ page }) => {
  const email = 'admin-panel-nonadmin@example.com';

  await page.goto('/');
  await signIn(page, email);
  await signedIn(page, email);

  await page.goto('/admin-panel');

  await expect(
    page.getByRole('heading', { name: 'Feature flags' }),
  ).toBeVisible();
  await expect(flagCheckbox(page, 'isNeonCardsEnabled')).toBeVisible();
  await expect(page.getByRole('button', { name: /^Delete / })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Create flag' })).toHaveCount(
    0,
  );
  await expect(page.getByRole('textbox', { name: 'Flag name' })).toHaveCount(0);
});

test('an admin creates, deletes and cannot duplicate flags', async ({
  page,
}) => {
  const email = '!23admin@example.com';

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

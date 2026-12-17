import { expect } from '@playwright/test';

import * as auth from './auth-helpers';
import { card, searchInput } from './favorites-helpers';

export const buyTicketButton = (page, showName) =>
  page.getByRole('button', { name: `Buy ticket for ${showName}` });

const nextButton = (page) =>
  page.getByRole('button', { name: 'Next', exact: true });

const backButton = (page) =>
  page.getByRole('button', { name: 'Back', exact: true });

// The signed-out entry: search a show, start the purchase, sign in through
// the /login detour and land on the hall step for the chosen show.
export const startPurchaseWhileSignedOut = async (page, email) => {
  await page.goto('/');
  await searchInput(page).fill('space');
  await expect(card(page, 'Space Tour')).toBeVisible();
  await expect(buyTicketButton(page, 'Space Tour')).toBeVisible();
  await buyTicketButton(page, 'Space Tour').click();

  await expect(page).toHaveURL(/\/login$/);
  await expect(auth.signInHeading(page)).toBeVisible();
  await auth.emailInput(page).fill(email);
  await auth.submitButton(page).click();

  await expect(page).toHaveURL(/\/buy-ticket\/\d+\/hall$/);
  await expect(
    page.getByRole('heading', { name: 'Choose a hall' }),
  ).toBeVisible();
};

// Hall 2 has a known occupied seat (A2) and an available one (C5); the walk
// proves both, that Next drives every transition, and that a Back round-trip
// keeps the draft.
export const completePurchase = async (page) => {
  await expect(nextButton(page)).toBeDisabled();
  await expect(backButton(page)).toHaveCount(0);

  await page.getByRole('button', { name: 'Choose Hall 2 · Orion' }).click();
  await expect(page).toHaveURL(/\/buy-ticket\/\d+\/hall$/);
  await expect(nextButton(page)).toBeEnabled();
  await nextButton(page).click();

  await expect(page).toHaveURL(/\/buy-ticket\/\d+\/showtime$/);
  await expect(nextButton(page)).toBeDisabled();
  await page
    .getByRole('button', { name: 'Choose showtime Sun, Dec 20 · 12:30' })
    .click();
  await expect(page).toHaveURL(/\/buy-ticket\/\d+\/showtime$/);
  await expect(nextButton(page)).toBeEnabled();
  await nextButton(page).click();

  await expect(page).toHaveURL(/\/buy-ticket\/\d+\/seat$/);
  await expect(
    page.getByRole('button', { name: 'Seat A2 (occupied)' }),
  ).toBeDisabled();
  await expect(nextButton(page)).toBeDisabled();
  await page.getByRole('button', { name: 'Seat C5' }).click();
  await expect(page).toHaveURL(/\/buy-ticket\/\d+\/seat$/);
  await expect(nextButton(page)).toBeEnabled();

  await backButton(page).click();
  await expect(page).toHaveURL(/\/buy-ticket\/\d+\/showtime$/);
  await expect(
    page.getByRole('button', { name: 'Choose showtime Sun, Dec 20 · 12:30' }),
  ).toHaveAttribute('aria-pressed', 'true');
  await nextButton(page).click();
  await expect(page).toHaveURL(/\/buy-ticket\/\d+\/seat$/);
  await expect(page.getByRole('button', { name: 'Seat C5' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await nextButton(page).click();

  await expect(page).toHaveURL(/\/buy-ticket\/\d+\/summary$/);
  const summary = page.getByRole('region', { name: 'Purchase summary' });

  await expect(summary.getByText('Hall 2 · Orion')).toBeVisible();
  await expect(summary.getByText('Sun, Dec 20 · 12:30')).toBeVisible();
  await expect(summary.getByText('Row C · Seat 5')).toBeVisible();

  await page.getByRole('button', { name: 'Confirm purchase' }).click();
  await expect(page).toHaveURL(/\/tickets$/);
};

export const expectTicketListed = async (page) => {
  await expect(page.getByRole('heading', { name: 'Space Tour' })).toBeVisible();
  await expect(page.getByText('Hall 2 · Orion')).toBeVisible();
  await expect(page.getByText('Sun, Dec 20 · 12:30')).toBeVisible();
  await expect(page.getByText('Row C · Seat 5')).toBeVisible();
};

export const reloginAndExpectTicket = async (page, email) => {
  await page.getByRole('link', { name: 'ScreenScout' }).click();
  await expect(page).toHaveURL(/\/\?q=space$/);
  await auth.logoutButton(page).click();
  await expect(auth.signInButton(page)).toBeVisible();

  await auth.signIn(page, email);
  await expect(auth.accountEmail(page, email)).toBeVisible();
  await page.getByRole('link', { name: 'My Tickets' }).click();
  await expect(page).toHaveURL(/\/tickets$/);
  await expectTicketListed(page);
};

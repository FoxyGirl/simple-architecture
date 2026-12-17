import { expect, test } from '@playwright/test';

import {
  accountEmail,
  emailInput,
  signIn,
  signInButton,
  signInHeading,
  submitButton,
} from './auth-helpers';
import { card, searchInput } from './favorites-helpers';

// The ticket-purchase entry flow: a signed-out visitor starts a purchase
// from a show card, signs in through the /login detour and returns to the
// wizard, then walks the hall and showtime steps. The catalog and purchases
// are served entirely by the backend — no TVmaze stub assertion is involved.
test('a signed-out user picks a hall and a showtime after signing in', async ({
  page,
}) => {
  const email = 'buy-ticket-flow@example.com';

  await page.goto('/');
  await searchInput(page).fill('space');
  await expect(card(page, 'Space Tour')).toBeVisible();

  const buyTicket = page.getByRole('button', {
    name: 'Buy ticket for Space Tour',
  });

  await expect(buyTicket).toBeVisible();
  await buyTicket.click();

  await expect(page).toHaveURL(/\/login$/);
  await expect(signInHeading(page)).toBeVisible();

  await emailInput(page).fill(email);
  await submitButton(page).click();

  await expect(page).toHaveURL(/\/buy-ticket\/\d+\/hall$/);
  await expect(
    page.getByRole('heading', { name: 'Choose a hall' }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Choose Hall 1 · Nova' }),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Choose Hall 2 · Orion' }).click();

  await expect(page).toHaveURL(/\/buy-ticket\/\d+\/showtime$/);
  await expect(
    page.getByRole('heading', { name: 'Pick a showtime' }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Choose showtime Sun, Dec 20 · 12:30' }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Choose showtime Sat, Dec 19 · 15:00' }),
  ).toHaveCount(0);

  await page
    .getByRole('button', { name: 'Choose showtime Sun, Dec 20 · 12:30' })
    .click();

  await expect(page).toHaveURL(/\/buy-ticket\/\d+\/seat$/);
});

// The My Tickets page is part of the signed-in area: the route guard sends a
// guest home, and a fresh account sees the empty state instead of a list.
test('/tickets is guarded and shows the empty state for a fresh account', async ({
  page,
}) => {
  const email = 'my-tickets-empty@example.com';

  await page.goto('/tickets');

  await expect(page).toHaveURL(/\/$/);
  await expect(signInButton(page)).toBeVisible();

  await signIn(page, email);
  await expect(page).toHaveURL(/\/$/);
  await expect(accountEmail(page, email)).toBeVisible();

  await page.getByRole('link', { name: 'My Tickets' }).click();

  await expect(page).toHaveURL(/\/tickets$/);
  await expect(
    page.getByRole('heading', { name: 'Upcoming visits' }),
  ).toBeVisible();
  await expect(page.getByText('No tickets yet.')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Browse shows' }),
  ).toBeVisible();
});

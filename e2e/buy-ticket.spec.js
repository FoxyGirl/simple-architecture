import { expect, test } from '@playwright/test';

import { ADMIN_EMAIL } from './admin-email.js';
import { accountEmail, signIn, signInButton } from './auth-helpers';
import {
  completePurchase,
  expectLiveFlag,
  expectPurchaseAnalytics,
  expectTicketListed,
  reloginAndExpectTicket,
  startPurchaseWhileSignedOut,
} from './buy-ticket-helpers';

// The combined purchase flow: a signed-out visitor starts a purchase from a
// show card, signs in through the /login detour, walks hall, showtime, seat
// and summary, then finds the persisted ticket after re-login. The admin
// identity also proves the live flag removes the button from an open page.
// The catalog and purchases are backend-owned — no TVmaze stub assertion.
test('a purchase completes, survives re-login and follows the live flag', async ({
  page,
  context,
}) => {
  const email = ADMIN_EMAIL;

  await startPurchaseWhileSignedOut(page, email);
  await completePurchase(page);
  await expectTicketListed(page);
  await expectPurchaseAnalytics(page, email);
  await reloginAndExpectTicket(page, email);
  await expectLiveFlag(page, context);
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

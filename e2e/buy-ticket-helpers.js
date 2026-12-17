import { expect } from '@playwright/test';

import {
  identityRow,
  openAnalytics,
  timelineEntry,
  waitForEvent,
} from './analytics-helpers';
import * as auth from './auth-helpers';
import { buyTicketButton, expectTicketListed } from './buy-ticket-purchase';
import { card, searchInput } from './favorites-helpers';

export {
  buyTicketButton,
  completePurchase,
  expectTicketListed,
  startPurchaseWhileSignedOut,
} from './buy-ticket-purchase';

const flagCheckbox = (page) =>
  page.getByRole('checkbox', { name: 'isBuyTicketEnabled', exact: true });

// Poll the flushed purchase event through the backend before the viewer reads it.
export const expectPurchaseAnalytics = async (page, email) => {
  await waitForEvent(page, email, 'ticket_purchased');
  await openAnalytics(page);
  await identityRow(page, email).click();
  await expect(
    timelineEntry(page, /Bought a ticket for Space Tour/),
  ).toBeVisible();
};

// Home stays open while the admin page toggles the live flag off and back on.
export const expectLiveFlag = async (page, context) => {
  await page.getByRole('link', { name: 'ScreenScout' }).click();
  await expect(page).toHaveURL(/\/\?q=space$/);
  await searchInput(page).fill('space');
  await expect(card(page, 'Space Tour')).toBeVisible();
  await expect(buyTicketButton(page, 'Space Tour')).toBeVisible();

  const adminPage = await context.newPage();
  await adminPage.goto('/admin-panel');

  const flag = flagCheckbox(adminPage);
  await expect(flag).toBeChecked();
  await flag.click();

  try {
    await expect(buyTicketButton(page, 'Space Tour')).toHaveCount(0);
  } finally {
    await flag.click();
    await expect(flag).toBeChecked();
  }

  await expect(buyTicketButton(page, 'Space Tour')).toBeVisible();
  await adminPage.close();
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

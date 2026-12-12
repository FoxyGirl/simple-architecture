import { expect, test } from '@playwright/test';

import {
  analyticsLink,
  anonymousGroup,
  identityRow,
  openAnalytics,
  signIn,
  timelineEntry,
  usersStatus,
  visitorId,
  waitForEvent,
  waitForIdentity,
} from './analytics-helpers';

// The analytics storage is in-memory and shared by every parallel spec, so
// each scenario asserts only its own identities: a unique admin-substring
// email per test and the fresh visitor UUID of its own browser context.

test('a signed-in viewer finds its search in the analytics history', async ({
  page,
}) => {
  const email = 'analytics-search-admin@example.com';

  await page.goto('/');
  await signIn(page, email);

  // The query is this spec's own cache key (the cache.spec retry-key
  // pattern): searching a shared one would warm the backend cache and
  // break the counter/cache assertions of the search and browse specs.
  // An unknown query is served from the stub's default fixture.
  await page
    .getByRole('textbox', { name: 'Search for TV shows' })
    .fill('analytics');
  await expect(
    page.getByRole('heading', { name: 'Mystery Machine' }),
  ).toBeVisible();

  // The transport flushes on an interval: wait for the executed search to
  // reach the storage, then read it back through the viewer UI.
  await waitForEvent(page, email, 'search_submit');

  await openAnalytics(page);
  await expect(identityRow(page, email)).toBeVisible();

  await identityRow(page, email).click();
  await expect(identityRow(page, email)).toHaveAttribute(
    'aria-pressed',
    'true',
  );

  const entry = timelineEntry(page, 'Performed a search: "analytics"');
  await expect(entry).toBeVisible();
  await expect(entry.locator('span').first()).toHaveText(/^\d{2}:\d{2}:\d{2}$/);
  await expect(page.getByRole('heading', { name: /^Today ·/ })).toBeVisible();
});

test('anonymous browsing lands under the visitor in the Anonymous group', async ({
  page,
}) => {
  const email = 'analytics-observer-admin@example.com';

  await page.goto('/');
  const visitor = await visitorId(page);
  expect(visitor).toMatch(/^[0-9a-f-]{36}$/);

  await signIn(page, email);

  // The boot events were queued before sign-in and may flush only after it:
  // attribution is stamped at track time, so they stay anonymous.
  await waitForIdentity(page, visitor);

  await openAnalytics(page);
  await expect(anonymousGroup(page)).toHaveAttribute('aria-expanded', 'true');

  const row = identityRow(page, visitor);
  await expect(row).toBeVisible();
  await row.click();
  await expect(row).toHaveAttribute('aria-pressed', 'true');

  await expect(timelineEntry(page, 'App session started')).toBeVisible();
  // The pre-sign-in navigation to /login is anonymous too, so the boot
  // page view is matched with an anchored pattern ('…page /' vs '/login').
  await expect(timelineEntry(page, /Opened the page \/$/)).toBeVisible();
});

test('a signed-in non-viewer sees no link and is redirected home', async ({
  page,
}) => {
  const email = 'analytics-outsider@example.com';

  await page.goto('/');
  await signIn(page, email);

  await expect(analyticsLink(page)).toBeHidden();

  await page.goto('/analytics');
  await expect(page).toHaveURL(/\/$/);
  await expect(
    page.getByRole('textbox', { name: 'Search for TV shows' }),
  ).toBeVisible();

  // The server stays the source of truth: the viewer API refuses a
  // signed-in email without the admin substring.
  expect(await usersStatus(page)).toBe(403);
});

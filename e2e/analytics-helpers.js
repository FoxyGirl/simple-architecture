// Shared helpers for the analytics E2E spec: backend probes that wait for
// queued batches to be ingested (the transport flushes on a 5s interval),
// sign-in composition and viewer-page locators. The probes replay the
// browser context's session through page.request, so they read exactly what
// the signed-in viewer may read. The in-memory storage is shared by every
// parallel spec, so assertions scope to this spec's own identities (unique
// emails, the fresh visitor UUID of each context), never to the full list.

import { expect } from '@playwright/test';

import { signIn as signInThroughPage, signedIn } from './auth-helpers';

const BACKEND = 'http://localhost:3001';

// Interval flush (5s) plus margin; the viewer page reads the storage once on
// mount, so a scenario waits for its data to be ingested before navigating.
const POLL_TIMEOUT_MS = 20_000;

export const signIn = async (page, email) => {
  await signInThroughPage(page, email);
  await signedIn(page, email);
};

// The browser context's visitor UUID — the anonymous attribution stamp.
export const visitorId = (page) =>
  page.evaluate(() => localStorage.getItem('screenscout_visitor_id'));

// Non-200 answers poll as "not yet": the probes run right after a sign-in,
// and a retry must see the fresh session instead of failing the poll.
const users = async (page) => {
  const response = await page.request.get(`${BACKEND}/api/analytics/users`);

  return response.ok() ? response.json() : [];
};

const history = async (page, id) => {
  const response = await page.request.get(
    `${BACKEND}/api/analytics/users/${encodeURIComponent(id)}/events`,
  );

  return response.ok() ? response.json() : [];
};

export const usersStatus = (page) =>
  page.request
    .get(`${BACKEND}/api/analytics/users`)
    .then((response) => response.status());

export const waitForIdentity = async (page, id) => {
  await expect
    .poll(async () => (await users(page)).some((entry) => entry.id === id), {
      message: `identity ${id} ingested into the analytics storage`,
      timeout: POLL_TIMEOUT_MS,
    })
    .toBe(true);
};

export const waitForEvent = async (page, id, name) => {
  await expect
    .poll(
      async () =>
        (await history(page, id)).some((event) => event.name === name),
      {
        message: `a ${name} event ingested for ${id}`,
        timeout: POLL_TIMEOUT_MS,
      },
    )
    .toBe(true);
};

// Viewer-page locators. The link name is exact because the account bar also
// carries the `Tickets Analytics` link, which the default substring match
// would resolve alongside `Analytics`.
export const analyticsLink = (page) =>
  page
    .getByRole('banner')
    .getByRole('link', { name: 'Analytics', exact: true });

export const analyticsHeading = (page) =>
  page.getByRole('heading', { name: 'Analytics', level: 1, exact: true });

// An identity row is a button (label + count/last-active meta); the
// accessible name contains the label, and aria-pressed marks the selection.
export const identityRow = (page, label) =>
  page.getByRole('button', { name: label });

export const anonymousGroup = (page) =>
  page.getByRole('button', { name: /^Anonymous/ });

export const timelineEntry = (page, description) =>
  page.locator('li').filter({ hasText: description });

// The PRD viewer entry: through the AccountBar link onto the page.
export const openAnalytics = async (page) => {
  await analyticsLink(page).click();
  await expect(page).toHaveURL(/\/analytics$/);
  await expect(analyticsHeading(page)).toBeVisible();
};

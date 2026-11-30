import { test, expect } from '@playwright/test';

// The URL mirror of the applied HomePage selection: every selection change
// replaces the query string, and a fresh app hydrates the selection back
// from it — the Redux store stays the single source of truth, the mirror
// only makes the selection shareable and refresh-safe.

const searchInput = (page) =>
  page.getByRole('textbox', { name: 'Search for TV shows' });

const card = (page, name) => page.getByRole('heading', { name });

const chip = (page, name) => page.getByRole('button', { name, exact: true });

const arrow = (page, label) => page.getByRole('button', { name: label });

test('selection changes are mirrored into the URL', async ({ page }) => {
  await page.goto('/');
  await searchInput(page).fill('world');

  // The debounced search apply mirrors the bare query.
  await expect(page).toHaveURL(/\/\?q=world$/);

  // Paginating replaces the entry: the page joins the mirror.
  await arrow(page, 'Next page').click();
  await expect(page).toHaveURL(/\/\?q=world&page=2$/);

  // A genre selection resets the page, so the mirror drops the page again.
  await chip(page, 'Drama').click();
  await expect(page).toHaveURL(/\/\?q=world&genre=Drama$/);

  // "All genres" is the default and stays out of the mirror.
  await chip(page, 'All genres').click();
  await expect(page).toHaveURL(/\/\?q=world$/);
});

test('a mirrored URL restores the selection on load', async ({ page }) => {
  await page.goto('/?q=world&genre=Drama&page=2');

  await expect(searchInput(page)).toHaveValue('world');
  await expect(chip(page, 'Drama')).toHaveAttribute('aria-pressed', 'true');
  // Page 2 of the four Drama shows of the "world" fixture.
  await expect(card(page, 'World News')).toBeVisible();
  await expect(page.getByText('Page 2 of 2')).toBeVisible();
  await expect(page).toHaveURL(/\/\?q=world&genre=Drama&page=2$/);
});

test('a query-less mirror falls back to the idle page', async ({ page }) => {
  await page.goto('/?genre=Drama&page=2');

  // Without a query the mirror describes no selection: the page idles and
  // the startup restore rewrites the bare URL.
  await expect(page).toHaveURL(/\/$/);
  await expect(searchInput(page)).toHaveValue('');
});

test('a deep link beyond the last page follows the served page', async ({
  page,
}) => {
  // "world" serves six shows over two pages: the backend clamps the
  // hand-edited page and the mirror follows the page actually served.
  await page.goto('/?q=world&page=99');

  await expect(card(page, 'World Wars')).toBeVisible();
  await expect(page.getByText('Page 2 of 2')).toBeVisible();
  await expect(page).toHaveURL(/\/\?q=world&page=2$/);
});

test('clearing the search returns the URL to the bare path', async ({
  page,
}) => {
  await page.goto('/?q=world');
  await expect(card(page, 'World Tour')).toBeVisible();

  await searchInput(page).fill('');

  await expect(page).toHaveURL(/\/$/);
});

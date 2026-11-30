import { expect } from '@playwright/test';

import { backButton, openSignIn, signedOut } from './auth-helpers';
import { arrow, card, searchInput } from './favorites-helpers';

// The HomePage view carried through the /login detour. The Redux store is
// the single source of truth for the search term, genre and page, so an
// in-app detour restores the view when the HomePage remounts, while a reload
// of the sign-in page starts from a fresh store and lands on the bare Home.
// The "space" fixture mirrors "world" (six shows, four Drama, two pages)
// without colliding with the cache-hit assertions of the browse spec. Every
// flow here writes no favorites, keeping the auth spec parallel-safe.

const chip = (page, name) => page.getByRole('button', { name, exact: true });

export const expectDramaPageTwo = async (page) => {
  await expect(searchInput(page)).toHaveValue('space');
  await expect(chip(page, 'Drama')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Page 2 of 2')).toBeVisible();
  await expect(card(page, 'Space News')).toBeVisible();
  await expect(card(page, 'Space Tour')).toHaveCount(0);
};

// Builds the Drama/page-2 view of the "space" results through the UI — the
// in-app way the store survives the /login detour (the deep-link path through
// the URL mirror is covered by the url-mirror spec).
export const buildDramaPageTwo = async (page) => {
  await page.goto('/');
  await searchInput(page).fill('space');
  await expect(card(page, 'Space Tour')).toBeVisible();

  await chip(page, 'Drama').click();
  await expect(chip(page, 'Drama')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('4 shows found')).toBeVisible();

  await arrow(page, 'Next page').click();
  await expectDramaPageTwo(page);
};

export const expectDefaultHomeFields = async (page) => {
  await expect(page).toHaveURL(/\/$/);
  await expect(searchInput(page)).toHaveValue('');
  await expect(
    page.getByRole('heading', { name: 'Discover your next obsession.' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Search Results' }),
  ).toHaveCount(0);
  await expect(page.getByRole('alert')).toHaveCount(0);
};

const expectDefaultHome = async (page) => {
  await expectDefaultHomeFields(page);
  await signedOut(page);
};

export const backToHomeRestoresFlow = async (page) => {
  await buildDramaPageTwo(page);

  await openSignIn(page);
  await backButton(page).click();

  await expectDramaPageTwo(page);
};

export const backToHomeDirectFlow = async (page) => {
  await page.goto('/login');
  await backButton(page).click();

  await expectDefaultHome(page);
};

export const backToHomeReloadFlow = async (page) => {
  await buildDramaPageTwo(page);

  await openSignIn(page);
  await page.reload();
  await backButton(page).click();

  await expectDefaultHome(page);
};

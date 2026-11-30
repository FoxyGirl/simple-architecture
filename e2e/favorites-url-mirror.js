import { expect } from '@playwright/test';

import {
  addFourSpaceShows,
  arrow,
  card,
  countButton,
  pageInfo,
  searchSpace,
  summaryIds,
} from './favorites-helpers';

// The URL mirror of the favorites list selection: the page is mirrored into
// the query string, a reload or deep link reopens the mirrored page, and an
// invalid or out-of-range mirror is normalized through the backend clamp.
export const favoritesUrlMirrorFlow = async (page, request, email) => {
  await searchSpace(page);
  await addFourSpaceShows(page);
  await expect.poll(() => summaryIds(request, email)).toHaveLength(4);

  // The count button reaches the Favorites page: bare URL, first page.
  await countButton(page, 4).click();
  await expect(page).toHaveURL(/\/favorites$/);
  await expect(pageInfo(page, 'Page 1 of 2')).toBeVisible();

  // Paginating mirrors the page into the query string.
  await arrow(page, 'Next page').click();
  await expect(card(page, 'Space Wars')).toBeVisible();
  await expect(page).toHaveURL(/\/favorites\?page=2$/);

  // A reload of the mirrored URL reopens the same page.
  await page.reload();
  await expect(card(page, 'Space Wars')).toBeVisible();
  await expect(pageInfo(page, 'Page 2 of 2')).toBeVisible();
  await expect(page).toHaveURL(/\/favorites\?page=2$/);

  // The first page is the default and leaves the mirror.
  await arrow(page, 'Previous page').click();
  await expect(card(page, 'Space Tour')).toBeVisible();
  await expect(page).toHaveURL(/\/favorites$/);

  // A deep link beyond the last page is served clamped, and the mirror
  // follows the page that was actually served.
  await page.goto('/favorites?page=99');
  await expect(card(page, 'Space Wars')).toBeVisible();
  await expect(pageInfo(page, 'Page 2 of 2')).toBeVisible();
  await expect(page).toHaveURL(/\/favorites\?page=2$/);

  // An invalid mirror normalizes to the bare first page.
  await page.goto('/favorites?page=abc');
  await expect(card(page, 'Space Tour')).toBeVisible();
  await expect(pageInfo(page, 'Page 1 of 2')).toBeVisible();
  await expect(page).toHaveURL(/\/favorites$/);
};

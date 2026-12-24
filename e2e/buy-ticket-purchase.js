import { expect } from '@playwright/test';

export const buyTicketButton = (page, showName) =>
  page.getByRole('button', { name: `Buy ticket for ${showName}` });

const nextButton = (page) =>
  page.getByRole('button', { name: 'Next', exact: true });

const backButton = (page) =>
  page.getByRole('button', { name: 'Back', exact: true });

const stepButton = (page, label) =>
  page.getByRole('button', { name: `Go to ${label}` });

const goToStep = async (page, label) => {
  await stepButton(page, label).click();
};

const showtimeChip = (page) =>
  page.getByRole('button', { name: 'Choose showtime Sun, Dec 20 · 12:30' });

// The draft's two picked seats survive every round-trip the walk makes.
const expectSeatsKept = async (page) => {
  await expect(
    page.getByText('2 seats selected', { exact: true }),
  ).toBeVisible();
  for (const seat of ['Seat C5', 'Seat C6']) {
    await expect(page.getByRole('button', { name: seat })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  }
};

// Hall 2 has a known occupied seat (A2) and two available ones (C5, C6);
// the walk proves all of them, that the step rail stays locked until each
// prerequisite is done and reopens the finished steps on the summary, and
// that a Back round-trip keeps both seats.
export const completePurchase = async (page) => {
  await expect(nextButton(page)).toBeDisabled();
  await expect(backButton(page)).toHaveCount(0);

  // Locked rail: with no hall chosen every later step stays unreachable.
  for (const label of ['Showtime', 'Seat', 'Summary']) {
    await expect(stepButton(page, label)).toBeDisabled();
  }

  await page.getByRole('button', { name: 'Choose Hall 2 · Orion' }).click();
  // The done hall unlocks the showtime step only; seat and summary stay put.
  await expect(stepButton(page, 'Showtime')).toBeEnabled();
  await expect(stepButton(page, 'Seat')).toBeDisabled();
  await expect(stepButton(page, 'Summary')).toBeDisabled();
  await expect(nextButton(page)).toBeEnabled();
  await nextButton(page).click();

  await expect(page).toHaveURL(/\/buy-ticket\/\d+\/showtime$/);
  await expect(nextButton(page)).toBeDisabled();
  await expect(stepButton(page, 'Seat')).toBeDisabled();
  await showtimeChip(page).click();
  await expect(nextButton(page)).toBeEnabled();
  await expect(stepButton(page, 'Seat')).toBeEnabled();
  await nextButton(page).click();

  await expect(page).toHaveURL(/\/buy-ticket\/\d+\/seat$/);
  await expect(
    page.getByRole('button', { name: 'Seat A2 (occupied)' }),
  ).toBeDisabled();
  await expect(nextButton(page)).toBeDisabled();
  await expect(
    page.getByText('0 seats selected', { exact: true }),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Seat C5' }).click();
  await expect(
    page.getByText('1 seat selected', { exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Seat C6' }).click();
  await expectSeatsKept(page);
  await expect(nextButton(page)).toBeEnabled();

  await backButton(page).click();
  await expect(page).toHaveURL(/\/buy-ticket\/\d+\/showtime$/);
  await expect(showtimeChip(page)).toHaveAttribute('aria-pressed', 'true');
  await nextButton(page).click();
  await expect(page).toHaveURL(/\/buy-ticket\/\d+\/seat$/);
  await expectSeatsKept(page);
  await nextButton(page).click();

  await expect(page).toHaveURL(/\/buy-ticket\/\d+\/summary$/);
  const summary = page.getByRole('region', { name: 'Purchase summary' });

  await expect(summary.getByText('Hall 2 · Orion')).toBeVisible();
  await expect(summary.getByText('Sun, Dec 20 · 12:30')).toBeVisible();
  await expect(
    summary.getByText('Row C · Seat 5, Row C · Seat 6'),
  ).toBeVisible();
  await expect(summary.getByText('2 tickets')).toBeVisible();

  // The finished steps stay clickable on the summary and keep the draft.
  for (const label of ['Hall', 'Showtime', 'Seat']) {
    await expect(stepButton(page, label)).toBeEnabled();
  }
  await goToStep(page, 'Seat');
  await expect(page).toHaveURL(/\/buy-ticket\/\d+\/seat$/);
  await expectSeatsKept(page);
  await goToStep(page, 'Summary');
  await expect(page).toHaveURL(/\/buy-ticket\/\d+\/summary$/);

  await page.getByRole('button', { name: 'Confirm purchase' }).click();
  await expect(page).toHaveURL(/\/tickets$/);
};

export const expectTicketListed = async (page) => {
  await expect(page.getByRole('heading', { name: 'Space Tour' })).toBeVisible();
  await expect(page.getByText('Hall 2 · Orion')).toBeVisible();
  await expect(page.getByText('Sun, Dec 20 · 12:30')).toBeVisible();
  await expect(page.getByText('Row C · Seat 5, Row C · Seat 6')).toBeVisible();
};

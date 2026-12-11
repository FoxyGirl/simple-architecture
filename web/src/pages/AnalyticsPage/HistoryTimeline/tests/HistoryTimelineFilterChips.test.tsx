import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { ALL_EVENTS_LABEL } from '../constants';
import styles from '../HistoryTimeline.module.css';
import { seedHistory, setup } from './helpers';

const chip = (name: string) => screen.getByRole('button', { name });
const chipRow = () => screen.getByRole('group', { name: 'Event kinds' });
const KIND_LABELS = ['Browsing', 'Search', 'Favorites', 'Account', 'Flags'];

const expectPressed = (name: string, isPressed: boolean) => {
  const button = chip(name);
  expect(button).toHaveAttribute('aria-pressed', String(isPressed));
  expect(button.classList.contains(styles.chipActive)).toBe(isPressed);
};

describe('HistoryTimeline kind filter chips', () => {
  beforeEach(() => seedHistory());

  afterEach(cleanup);

  it('starts with All events active and every kind chip inactive', () => {
    setup();

    expect(
      within(chipRow())
        .getAllByRole('button')
        .map((button) => button.textContent),
    ).toEqual([ALL_EVENTS_LABEL, ...KIND_LABELS]);

    expectPressed(ALL_EVENTS_LABEL, true);
    for (const label of KIND_LABELS) expectPressed(label, false);

    expect(screen.getByText('legacy_ping')).toBeVisible();
  });

  it('shows only the events of a clicked kind', () => {
    setup();

    fireEvent.click(chip('Search'));

    expectPressed('Search', true);
    expectPressed(ALL_EVENTS_LABEL, false);
    expect(
      screen.getByText('Performed a search: "breaking bad"'),
    ).toBeVisible();
    expect(screen.queryByText('Signed out')).not.toBeInTheDocument();
    expect(
      screen.queryByText('Opened the page /favorites'),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('legacy_ping')).not.toBeInTheDocument();
  });

  it('unions multiple kinds and drops one deselected kind', () => {
    setup();

    fireEvent.click(chip('Search'));
    fireEvent.click(chip('Account'));

    expectPressed('Search', true);
    expectPressed('Account', true);
    expect(
      screen.getByText('Performed a search: "breaking bad"'),
    ).toBeVisible();
    expect(screen.getByText('Signed out')).toBeVisible();
    expect(
      screen.queryByText('Opened the page /favorites'),
    ).not.toBeInTheDocument();

    fireEvent.click(chip('Search'));

    expectPressed('Search', false);
    expectPressed('Account', true);
    expect(
      screen.queryByText('Performed a search: "breaking bad"'),
    ).not.toBeInTheDocument();
    expect(screen.getByText('Signed out')).toBeVisible();
  });

  it('returns to All events when the last kind is deselected or All events is clicked', () => {
    setup();

    fireEvent.click(chip('Flags'));
    fireEvent.click(chip('Flags'));

    expectPressed(ALL_EVENTS_LABEL, true);
    expectPressed('Flags', false);
    expect(screen.getByText('legacy_ping')).toBeVisible();

    fireEvent.click(chip('Browsing'));
    fireEvent.click(chip('Account'));
    fireEvent.click(chip(ALL_EVENTS_LABEL));

    expectPressed(ALL_EVENTS_LABEL, true);
    expectPressed('Browsing', false);
    expectPressed('Account', false);
    expect(screen.getByText('legacy_ping')).toBeVisible();
  });

  it('keeps the base chip class on every chip and outlines only the active ones', () => {
    setup();

    fireEvent.click(chip('Search'));

    for (const button of within(chipRow()).getAllByRole('button')) {
      expect(button).toHaveClass(styles.chip);
    }

    expectPressed('Search', true);
    for (const label of [
      ALL_EVENTS_LABEL,
      ...KIND_LABELS.filter((name) => name !== 'Search'),
    ]) {
      expect(chip(label)).not.toHaveClass(styles.chipActive);
    }
  });
});

import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { ALL_EVENTS_LABEL } from '../constants';

import {
  CHIP_KIND_LABELS,
  chip,
  chipRow,
  expectChipPressed,
  seedHistory,
  setup,
} from './helpers';

import styles from '../HistoryTimeline.module.css';

describe('HistoryTimeline kind filter chips', () => {
  beforeEach(() => seedHistory());

  afterEach(cleanup);

  it('starts with All events active and every kind chip inactive', () => {
    setup();

    expect(
      within(chipRow())
        .getAllByRole('button')
        .map((button) => button.textContent),
    ).toEqual([ALL_EVENTS_LABEL, ...CHIP_KIND_LABELS]);

    expectChipPressed(ALL_EVENTS_LABEL, true);
    for (const label of CHIP_KIND_LABELS) expectChipPressed(label, false);
    expect(screen.getByText('6 events · signed-in user')).toBeVisible();
    expect(screen.getByText('legacy_ping')).toBeVisible();
  });

  it('narrows to one kind, unions more, and drops a deselected kind', () => {
    setup();

    fireEvent.click(chip('Search'));

    expectChipPressed('Search', true);
    expectChipPressed(ALL_EVENTS_LABEL, false);
    expect(screen.getByText('1 event · signed-in user')).toBeVisible();
    expect(screen.queryByText('Signed out')).not.toBeInTheDocument();
    expect(
      screen.queryByText('Opened the page /favorites'),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('legacy_ping')).not.toBeInTheDocument();

    fireEvent.click(chip('Account'));

    expectChipPressed('Search', true);
    expectChipPressed('Account', true);
    expect(screen.getByText('2 events · signed-in user')).toBeVisible();
    expect(screen.getByText('Signed out')).toBeVisible();
    expect(
      screen.getByText('Performed a search: "breaking bad"'),
    ).toBeVisible();

    fireEvent.click(chip('Search'));

    expectChipPressed('Search', false);
    expectChipPressed('Account', true);
    expect(screen.getByText('1 event · signed-in user')).toBeVisible();
    expect(
      screen.queryByText('Performed a search: "breaking bad"'),
    ).not.toBeInTheDocument();
    expect(screen.getByText('Signed out')).toBeVisible();
  });

  it('returns to All events when the last kind is deselected or All events is clicked', () => {
    setup();

    fireEvent.click(chip('Flags'));

    expect(screen.getByText('0 events · signed-in user')).toBeVisible();
    expect(screen.getByText('No events match the filters.')).toBeVisible();
    expect(screen.queryByText(/No events recorded/)).not.toBeInTheDocument();

    fireEvent.click(chip('Flags'));

    expectChipPressed(ALL_EVENTS_LABEL, true);
    expectChipPressed('Flags', false);
    expect(screen.getByText('6 events · signed-in user')).toBeVisible();
    expect(screen.getByText('legacy_ping')).toBeVisible();

    fireEvent.click(chip('Browsing'));
    fireEvent.click(chip('Account'));
    expect(screen.getByText('4 events · signed-in user')).toBeVisible();

    fireEvent.click(chip(ALL_EVENTS_LABEL));

    expectChipPressed(ALL_EVENTS_LABEL, true);
    expectChipPressed('Browsing', false);
    expectChipPressed('Account', false);
    expect(screen.getByText('6 events · signed-in user')).toBeVisible();
  });

  it('keeps the base chip class on every chip and outlines only the active ones', () => {
    setup();

    fireEvent.click(chip('Search'));

    for (const button of within(chipRow()).getAllByRole('button')) {
      expect(button).toHaveClass(styles.chip);
    }

    expectChipPressed('Search', true);
    for (const label of [
      ALL_EVENTS_LABEL,
      ...CHIP_KIND_LABELS.filter((name) => name !== 'Search'),
    ]) {
      expect(chip(label)).not.toHaveClass(styles.chipActive);
    }
  });
});

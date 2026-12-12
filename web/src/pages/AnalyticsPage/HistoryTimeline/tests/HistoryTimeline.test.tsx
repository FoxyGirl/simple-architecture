import { cleanup, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { dayHeadings, seedHistory, setup } from './helpers';

describe('HistoryTimeline', () => {
  beforeEach(() => seedHistory());

  afterEach(cleanup);

  it('heads the timeline with the selected identity', () => {
    setup();

    expect(screen.getByText('admin@test.dev')).toBeVisible();
    expect(screen.getByText('6 events · signed-in user')).toBeVisible();
  });

  it('groups the history by day with the newest day first', () => {
    setup();

    const [first, second] = dayHeadings();
    expect(first).toHaveTextContent('Dec 11, 2026');
    expect(second).toHaveTextContent('Dec 10, 2026');

    const descriptions = screen
      .getAllByRole('listitem')
      .map((item) => item.textContent ?? '');
    expect(descriptions[0]).toContain('Selected "user@test.dev" in Analytics');
    expect(
      descriptions.findIndex((text) =>
        text.includes('Selected "user@test.dev" in Analytics'),
      ),
    ).toBeLessThan(
      descriptions.findIndex((text) => text.includes('App session started')),
    );
  });

  it('renders HH:MM:SS times and human-readable descriptions', () => {
    setup();

    expect(screen.getByText('21:14:07')).toBeVisible();
    expect(screen.getByText('09:58:12')).toBeVisible();
    expect(screen.getByText('Opened the page /favorites')).toBeVisible();
    expect(
      screen.getByText('Performed a search: "breaking bad"'),
    ).toBeVisible();
    expect(
      screen.getByText('Selected "user@test.dev" in Analytics'),
    ).toBeVisible();
  });

  it('shows an unknown event name as-is', () => {
    setup();

    expect(screen.getByText('legacy_ping')).toBeVisible();
  });
});

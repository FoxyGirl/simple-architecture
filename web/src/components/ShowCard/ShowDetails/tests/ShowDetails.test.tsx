import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { resetFeatureFlagsHarness } from '~/libs/featureFlags/adapters/tests/useFeatureFlagHarness';

import { renderDetails } from './detailsHarness';

const openDetails = () => {
  fireEvent.click(
    screen.getByRole('button', { name: 'View details for Show One' }),
  );

  return screen.getByRole('dialog', { name: 'Show One' });
};

describe('ShowDetails', () => {
  afterEach(() => {
    cleanup();
    resetFeatureFlagsHarness();
  });

  it('opens the details modal with the show summary as plain text', () => {
    renderDetails();

    const dialog = openDetails();

    expect(dialog).toHaveTextContent('About the show');
    expect(dialog).toHaveTextContent('A banana show. Second paragraph.');
    expect(dialog).not.toHaveTextContent('<p>');
  });

  it('closes the details modal with its close button', () => {
    renderDetails();
    openDetails();

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes the details modal on Escape', () => {
    renderDetails();
    openDetails();

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('falls back when the show has no summary', () => {
    renderDetails({ summary: null });

    expect(openDetails()).toHaveTextContent('No summary available.');
  });
});

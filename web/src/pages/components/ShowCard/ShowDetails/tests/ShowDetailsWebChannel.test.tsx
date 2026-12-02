import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { resetFeatureFlagsHarness } from '~/libs/featureFlags/adapters/tests/useFeatureFlagHarness';

import { webChannel } from '../../tests/show';

import { renderDetails } from './detailsHarness';

const openWebChannel = () => {
  fireEvent.click(
    screen.getByRole('button', { name: 'View details for Show One' }),
  );
  fireEvent.click(screen.getByRole('button', { name: 'Web channel' }));

  return screen.getByRole('dialog', { name: 'Web Channel' });
};

describe('ShowDetails web channel', () => {
  afterEach(() => {
    cleanup();
    resetFeatureFlagsHarness();
  });

  it('hides the footer action when the show has no web channel', () => {
    renderDetails({ webChannel: null });

    fireEvent.click(
      screen.getByRole('button', { name: 'View details for Show One' }),
    );

    expect(
      screen.queryByRole('button', { name: 'Web channel' }),
    ).not.toBeInTheDocument();
  });

  it('opens the web channel dialog on top of the details dialog', () => {
    renderDetails();

    const dialog = openWebChannel();

    expect(dialog).toHaveTextContent('Tencent QQ');
    expect(dialog).toHaveTextContent('China · CN');
    expect(dialog).not.toHaveTextContent('104');
    expect(
      screen.getByRole('dialog', { name: 'Show One' }),
    ).toBeInTheDocument();

    const link = within(dialog).getByRole('link', {
      name: 'https://v.qq.com/',
    });

    expect(link).toHaveAttribute('href', 'https://v.qq.com/');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('falls back when the country is missing', () => {
    renderDetails({ webChannel: { ...webChannel(), country: null } });

    const dialog = openWebChannel();

    expect(within(dialog).getByText('—')).toBeInTheDocument();
  });

  it('falls back when the official site is missing', () => {
    renderDetails({ webChannel: { ...webChannel(), officialSite: null } });

    const dialog = openWebChannel();

    expect(within(dialog).queryByRole('link')).not.toBeInTheDocument();
    expect(within(dialog).getByText('—')).toBeInTheDocument();
  });

  it('closes only the web channel dialog on Escape', () => {
    renderDetails();
    openWebChannel();

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(
      screen.queryByRole('dialog', { name: 'Web Channel' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('dialog', { name: 'Show One' }),
    ).toBeInTheDocument();
  });

  it('closes only the web channel dialog with its close button', () => {
    renderDetails();
    const dialog = openWebChannel();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }));

    expect(
      screen.queryByRole('dialog', { name: 'Web Channel' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('dialog', { name: 'Show One' }),
    ).toBeInTheDocument();
  });
});

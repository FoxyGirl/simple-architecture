import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as analytics from '~/libs/analytics';
import { resetFeatureFlagsHarness } from '~/libs/featureFlags/adapters/tests/useFeatureFlagHarness';

import { renderDetails } from './detailsHarness';

vi.mock('~/libs/analytics', async (importOriginal) =>
  (await import('~/test/analytics-mock')).analyticsSpiesFactory(importOriginal),
);

const trackShowDetailsOpen = vi.mocked(analytics.trackShowDetailsOpen);
const trackShowExternalLinkClick = vi.mocked(
  analytics.trackShowExternalLinkClick,
);

const openDetails = () => {
  fireEvent.click(
    screen.getByRole('button', { name: 'View details for Show One' }),
  );
};

const openWebChannel = () => {
  openDetails();
  fireEvent.click(screen.getByRole('button', { name: 'Web channel' }));

  return screen.getByRole('dialog', { name: 'Web Channel' });
};

describe('ShowDetails tracking', () => {
  beforeEach(() => {
    trackShowDetailsOpen.mockClear();
    trackShowExternalLinkClick.mockClear();
  });

  afterEach(() => {
    cleanup();
    resetFeatureFlagsHarness();
  });

  it('records show_details_open with the show id and name', () => {
    renderDetails();

    openDetails();

    expect(trackShowDetailsOpen).toHaveBeenCalledTimes(1);
    expect(trackShowDetailsOpen).toHaveBeenCalledWith({
      id: 1,
      name: 'Show One',
    });
  });

  it('records show_external_link_click with the show and the url', () => {
    renderDetails();

    const dialog = openWebChannel();
    const link = within(dialog).getByRole('link', {
      name: 'https://v.qq.com/',
    });

    // happy-dom performs the anchor navigation: keep the test hermetic —
    // the suite asserts the tracking, not the browser jump.
    link.addEventListener('click', (event) => event.preventDefault());
    fireEvent.click(link);

    expect(trackShowExternalLinkClick).toHaveBeenCalledTimes(1);
    expect(trackShowExternalLinkClick).toHaveBeenCalledWith(
      { id: 1, name: 'Show One' },
      'https://v.qq.com/',
    );
  });
});

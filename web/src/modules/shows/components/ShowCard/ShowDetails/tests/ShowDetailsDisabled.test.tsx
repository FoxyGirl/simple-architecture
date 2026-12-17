import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { FEATURE_FLAG } from '~/constants';
import {
  resetFeatureFlagsHarness,
  setUpFeatureFlags,
} from '~/libs/featureFlags/adapters/tests/useFeatureFlagHarness';

import { ShowDetails } from '..';

import { show } from '../../tests/show';

const renderDetails = () => {
  const selected = show();

  return render(
    <ShowDetails
      showId={selected.id}
      showName={selected.name}
      summary={selected.summary}
      webChannel={selected.webChannel}
    />,
  );
};

describe('ShowDetails feature flag', () => {
  afterEach(() => {
    cleanup();
    resetFeatureFlagsHarness();
  });

  it('renders nothing before the stream delivers the flag', () => {
    setUpFeatureFlags();

    const { container } = renderDetails();

    expect(container).toBeEmptyDOMElement();
    expect(
      screen.queryByRole('button', { name: 'View details for Show One' }),
    ).not.toBeInTheDocument();
  });

  it('shows the trigger when the stream enables the flag', () => {
    const flags = setUpFeatureFlags();
    renderDetails();

    flags.emit({ [FEATURE_FLAG.SHOW_DETAILS]: true });

    expect(
      screen.getByRole('button', { name: 'View details for Show One' }),
    ).toBeVisible();
  });

  it('hides the trigger live when the stream disables the flag', () => {
    const flags = setUpFeatureFlags();
    renderDetails();

    flags.emit({ [FEATURE_FLAG.SHOW_DETAILS]: true });
    flags.emit({ [FEATURE_FLAG.SHOW_DETAILS]: false });

    expect(
      screen.queryByRole('button', { name: 'View details for Show One' }),
    ).not.toBeInTheDocument();
  });
});

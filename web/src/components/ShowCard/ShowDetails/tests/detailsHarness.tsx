import { render } from '@testing-library/react';

import { setUpFeatureFlags } from '~/libs/featureFlags/adapters/tests/useFeatureFlagHarness';

import type { Show } from '~/types';

import { ShowDetails } from '..';

import { show } from '../../tests/show';

/**
 * Renders ShowDetails with the live details flag switched on: the presenter's
 * default is off until the stream delivers a snapshot.
 */
export const renderDetails = (overrides?: Partial<Show>) => {
  const flags = setUpFeatureFlags();
  const view = render(<ShowDetails show={show(overrides)} />);

  flags.emit({ isShowDetailsEnabled: true });

  return view;
};

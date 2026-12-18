import { render } from '@testing-library/react';

import { setUpFeatureFlags } from '~/libs/featureFlags/adapters/tests/useFeatureFlagHarness';

import type { Show } from '~/types/show';

import { FEATURE_FLAG } from '~/constants';

import { ShowDetails } from '..';
import { show } from '../../tests/show';

/**
 * Renders ShowDetails with the live details flag switched on: the presenter's
 * default is off until the stream delivers a snapshot.
 */
export const renderDetails = (overrides?: Partial<Show>) => {
  const flags = setUpFeatureFlags();
  const selected = show(overrides);
  const view = render(
    <ShowDetails
      showId={selected.id}
      showName={selected.name}
      summary={selected.summary}
      webChannel={selected.webChannel}
    />,
  );

  flags.emit({ [FEATURE_FLAG.SHOW_DETAILS]: true });

  return view;
};

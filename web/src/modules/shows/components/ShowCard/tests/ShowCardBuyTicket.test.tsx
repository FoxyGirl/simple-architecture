import { cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';

import {
  resetFeatureFlagsHarness,
  setUpFeatureFlags,
} from '~/libs/featureFlags/adapters/tests/useFeatureFlagHarness';

import { store } from '~/store';

import { FEATURE_FLAG } from '~/constants';

import { ShowCard } from '..';
import { show } from './show';

const renderCard = () =>
  render(
    <Provider store={store}>
      <MemoryRouter>
        <ShowCard show={show()} isFavorite onToggleFavorite={() => {}} />
      </MemoryRouter>
    </Provider>,
  );

describe('ShowCard Buy Ticket flag', () => {
  afterEach(() => {
    cleanup();
    resetFeatureFlagsHarness();
  });

  it('renders the button when the flag is on', () => {
    const flags = setUpFeatureFlags();
    flags.emit({ [FEATURE_FLAG.BUY_TICKET]: true });

    renderCard();

    expect(
      screen.getByRole('button', { name: 'Buy ticket for Show One' }),
    ).toBeInTheDocument();
  });

  it('renders no button when the flag is off', () => {
    const flags = setUpFeatureFlags();
    flags.emit({ [FEATURE_FLAG.BUY_TICKET]: false });

    renderCard();

    expect(
      screen.queryByRole('button', { name: 'Buy ticket for Show One' }),
    ).not.toBeInTheDocument();
  });
});

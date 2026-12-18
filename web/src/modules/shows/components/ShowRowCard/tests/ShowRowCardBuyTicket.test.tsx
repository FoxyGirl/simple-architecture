import { cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';

import {
  resetFeatureFlagsHarness,
  setUpFeatureFlags,
} from '~/libs/featureFlags/adapters/tests/useFeatureFlagHarness';

import { store } from '~/store';

import type { Show } from '~/types/show';

import { FEATURE_FLAG } from '~/constants';

import { ShowRowCard } from '..';

const show = (): Show =>
  ({
    id: 1,
    name: 'Show One',
    genres: ['Drama'],
    premiered: '2010-05-01',
  }) as Show;

const renderCard = () =>
  render(
    <Provider store={store}>
      <MemoryRouter>
        <ShowRowCard show={show()} isFavorite onToggleFavorite={() => {}} />
      </MemoryRouter>
    </Provider>,
  );

describe('ShowRowCard Buy Ticket flag', () => {
  afterEach(() => {
    cleanup();
    resetFeatureFlagsHarness();
  });

  it('renders the icon button when the flag is on', () => {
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

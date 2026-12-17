import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { FEATURE_FLAG } from '~/constants';
import {
  resetFeatureFlagsHarness,
  setUpFeatureFlags,
} from '~/libs/featureFlags/adapters/tests/useFeatureFlagHarness';
import type { Show } from '~/types/show';

import { ShowCard } from '..';

import { show } from './show';

const renderCard = (onBuyTicket: (selected: Show) => void) =>
  render(
    <ShowCard
      show={show()}
      isFavorite
      onToggleFavorite={() => {}}
      onBuyTicket={onBuyTicket}
    />,
  );

describe('ShowCard Buy Ticket flag', () => {
  afterEach(() => {
    cleanup();
    resetFeatureFlagsHarness();
  });

  it('renders the button and reports the card show when the flag is on', () => {
    const flags = setUpFeatureFlags();
    flags.emit({ [FEATURE_FLAG.BUY_TICKET]: true });

    const selected = show();
    const onBuyTicket = vi.fn();

    render(
      <ShowCard
        show={selected}
        isFavorite
        onToggleFavorite={() => {}}
        onBuyTicket={onBuyTicket}
      />,
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Buy ticket for Show One' }),
    );

    expect(onBuyTicket).toHaveBeenCalledWith(selected);
  });

  it('renders no button when the flag is off', () => {
    const flags = setUpFeatureFlags();
    flags.emit({ [FEATURE_FLAG.BUY_TICKET]: false });

    renderCard(() => {});

    expect(
      screen.queryByRole('button', { name: 'Buy ticket for Show One' }),
    ).not.toBeInTheDocument();
  });
});

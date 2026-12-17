import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { FEATURE_FLAG } from '~/constants';
import {
  resetFeatureFlagsHarness,
  setUpFeatureFlags,
} from '~/libs/featureFlags/adapters/tests/useFeatureFlagHarness';
import type { Show } from '~/types/show';

import { ShowRowCard } from '..';

const show = (): Show =>
  ({
    id: 1,
    name: 'Show One',
    genres: ['Drama'],
    premiered: '2010-05-01',
  }) as Show;

const renderCard = (onBuyTicket: (selected: Show) => void) =>
  render(
    <ShowRowCard
      show={show()}
      isFavorite
      onToggleFavorite={() => {}}
      onBuyTicket={onBuyTicket}
    />,
  );

describe('ShowRowCard Buy Ticket flag', () => {
  afterEach(() => {
    cleanup();
    resetFeatureFlagsHarness();
  });

  it('renders the icon button and reports the row show when the flag is on', () => {
    const flags = setUpFeatureFlags();
    flags.emit({ [FEATURE_FLAG.BUY_TICKET]: true });

    const selected = show();
    const onBuyTicket = vi.fn();

    render(
      <ShowRowCard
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

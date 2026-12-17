import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { FEATURE_FLAG } from '~/constants';
import {
  resetFeatureFlagsHarness,
  setUpFeatureFlags,
} from '~/libs/featureFlags/adapters/tests/useFeatureFlagHarness';

import type { Show } from '~/types/show';

import { ShowRowCard } from '..';

import neonStyles from '../../NeonCardsStyles/NeonCardsStyles.module.css';

import styles from '../ShowRowCard.module.css';

const show = (): Show =>
  ({
    id: 1,
    name: 'Show One',
    genres: ['Drama'],
    premiered: '2010-05-01',
  }) as Show;

const renderCard = () =>
  render(<ShowRowCard show={show()} isFavorite onToggleFavorite={() => {}} />);

describe('ShowRowCard neon flag', () => {
  afterEach(() => {
    cleanup();
    resetFeatureFlagsHarness();
  });

  it('renders without the neon classes before the stream delivers the flag', () => {
    setUpFeatureFlags();
    renderCard();

    expect(screen.getByRole('article')).not.toHaveClass(neonStyles.neonRow);
    expect(screen.getByRole('article')).toHaveClass(styles.row);
    expect(screen.getByRole('heading', { name: 'Show One' })).not.toHaveClass(
      neonStyles.neonTitle,
    );
  });

  it('toggles the neon classes live as the stream changes the flag', () => {
    const flags = setUpFeatureFlags();
    renderCard();

    flags.emit({ [FEATURE_FLAG.NEON_CARDS]: true });

    expect(screen.getByRole('article')).toHaveClass(neonStyles.neonRow);
    expect(screen.getByRole('heading', { name: 'Show One' })).toHaveClass(
      neonStyles.neonTitle,
    );

    flags.emit({ [FEATURE_FLAG.NEON_CARDS]: false });

    expect(screen.getByRole('article')).not.toHaveClass(neonStyles.neonRow);
  });
});

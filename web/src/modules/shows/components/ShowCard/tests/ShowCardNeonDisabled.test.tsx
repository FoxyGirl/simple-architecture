import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { FEATURE_FLAG } from '~/constants';
import {
  resetFeatureFlagsHarness,
  setUpFeatureFlags,
} from '~/libs/featureFlags/adapters/tests/useFeatureFlagHarness';

import { ShowCard } from '..';

import { show } from './show';

import neonStyles from '../../NeonCardsStyles/NeonCardsStyles.module.css';

import styles from '../ShowCard.module.css';

const renderCard = () =>
  render(<ShowCard show={show()} isFavorite onToggleFavorite={() => {}} />);

describe('ShowCard neon flag', () => {
  afterEach(() => {
    cleanup();
    resetFeatureFlagsHarness();
  });

  it('renders without the neon classes before the stream delivers the flag', () => {
    setUpFeatureFlags();
    renderCard();

    expect(screen.getByRole('article')).not.toHaveClass(neonStyles.neonCard);
    expect(screen.getByRole('article')).toHaveClass(styles.card);
    expect(screen.getByRole('heading', { name: 'Show One' })).not.toHaveClass(
      neonStyles.neonTitle,
    );
  });

  it('toggles the neon classes live as the stream changes the flag', () => {
    const flags = setUpFeatureFlags();
    renderCard();

    flags.emit({ [FEATURE_FLAG.NEON_CARDS]: true });

    expect(screen.getByRole('article')).toHaveClass(neonStyles.neonCard);
    expect(screen.getByRole('heading', { name: 'Show One' })).toHaveClass(
      neonStyles.neonTitle,
    );

    flags.emit({ [FEATURE_FLAG.NEON_CARDS]: false });

    expect(screen.getByRole('article')).not.toHaveClass(neonStyles.neonCard);
  });
});

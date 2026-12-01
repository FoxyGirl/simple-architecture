import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ShowCard } from '..';

import { show } from './show';

import neonStyles from '../../NeonCards/NeonCards.module.css';

import styles from '../ShowCard.module.css';

vi.mock(import('~/constants'), async (importOriginal) => {
  const actual = await importOriginal();

  return { ...actual, isNeonCardsEnabled: false };
});

describe('ShowCard neon flag', () => {
  afterEach(cleanup);

  it('renders without the neon classes while the flag is off', () => {
    render(<ShowCard show={show()} isFavorite onToggleFavorite={() => {}} />);

    expect(screen.getByRole('article')).not.toHaveClass(neonStyles.neonCard);
    expect(screen.getByRole('article')).toHaveClass(styles.card);
    expect(screen.getByRole('heading', { name: 'Show One' })).not.toHaveClass(
      neonStyles.neonTitle,
    );
  });
});

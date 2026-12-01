import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Show } from '~/types';

import { ShowRowCard } from '..';

import neonStyles from '../../NeonCards/NeonCards.module.css';

import styles from '../ShowRowCard.module.css';

const show = (): Show =>
  ({
    id: 1,
    name: 'Show One',
    genres: ['Drama'],
    premiered: '2010-05-01',
  }) as Show;

vi.mock(import('~/constants'), async (importOriginal) => {
  const actual = await importOriginal();

  return { ...actual, isNeonCardsEnabled: false };
});

describe('ShowRowCard neon flag', () => {
  afterEach(cleanup);

  it('renders without the neon classes while the flag is off', () => {
    render(
      <ShowRowCard show={show()} isFavorite onToggleFavorite={() => {}} />,
    );

    expect(screen.getByRole('article')).not.toHaveClass(neonStyles.neonRow);
    expect(screen.getByRole('article')).toHaveClass(styles.row);
    expect(screen.getByRole('heading', { name: 'Show One' })).not.toHaveClass(
      neonStyles.neonTitle,
    );
  });
});

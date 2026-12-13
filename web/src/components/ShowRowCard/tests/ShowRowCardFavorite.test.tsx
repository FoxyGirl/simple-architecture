import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Show } from '~/types/show';

import { ShowRowCard } from '..';

const show = (): Show =>
  ({
    id: 1,
    name: 'Show One',
    genres: ['Drama'],
    premiered: '2010-05-01',
  }) as Show;

describe('ShowRowCard favorite handler', () => {
  afterEach(cleanup);

  it('reports the card show when the heart is toggled', () => {
    const selected = show();
    const onToggleFavorite = vi.fn();

    render(
      <ShowRowCard
        show={selected}
        isFavorite
        onToggleFavorite={onToggleFavorite}
      />,
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Remove Show One from favorites' }),
    );

    expect(onToggleFavorite).toHaveBeenCalledWith(selected);
  });
});

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ShowCard } from '..';

import { show } from './show';

describe('ShowCard favorite handler', () => {
  afterEach(cleanup);

  it('reports the card show when the heart is toggled', () => {
    const selected = show();
    const onToggleFavorite = vi.fn();

    render(
      <ShowCard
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

import clsx from 'clsx';
import { memo } from 'react';

import { useGenreFilter } from './logic/useGenreFilter';

import styles from './GenreFilter.module.css';

type GenreFilterProps = {
  onSelectGenre: (genre: string) => void;
};

export const GenreFilter = memo(({ onSelectGenre }: GenreFilterProps) => {
  const { chips, activeGenre } = useGenreFilter();

  return (
    <div className={styles.filter} role="group" aria-label="Filter by genre">
      {chips.map((genre) => {
        const isActive = genre === activeGenre;

        return (
          <button
            key={genre}
            className={clsx(styles.chip, { [styles.chipActive]: isActive })}
            type="button"
            aria-pressed={isActive}
            onClick={() => onSelectGenre(genre)}
          >
            {genre}
          </button>
        );
      })}
    </div>
  );
});

GenreFilter.displayName = 'GenreFilter';

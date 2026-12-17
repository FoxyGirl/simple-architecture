import { memo } from 'react';

import { useShowtimeStep } from './logic/useShowtimeStep';
import { ShowtimeChip } from './ShowtimeChip';

import styles from './ShowtimeStep.module.css';

/**
 * The showtime step: only the chosen hall's screenings as selectable chips.
 * Selecting one stores it; the shell's footer opens the seat step. The step
 * guard in the presenter returns a visitor without a hall to the hall step.
 */
export const ShowtimeStep = memo(() => {
  const {
    showtimeCards,
    hasShowtimes,
    isLoading,
    isError,
    isReady,
    errorMessage,
    onSelectShowtime,
    onRetry,
  } = useShowtimeStep();

  return (
    <section className={styles.step}>
      {isLoading && (
        <p className={styles.status} role="status">
          Loading showtimes…
        </p>
      )}

      {isError && (
        <div className={styles.error} role="alert">
          <p className={styles.errorText}>{errorMessage}</p>
          <button type="button" className={styles.retry} onClick={onRetry}>
            Try again
          </button>
        </div>
      )}

      {isReady && hasShowtimes && (
        <div className={styles.showtimes}>
          {showtimeCards.map((showtime) => (
            <ShowtimeChip
              key={showtime.id}
              {...showtime}
              onSelect={onSelectShowtime}
            />
          ))}
        </div>
      )}
    </section>
  );
});

ShowtimeStep.displayName = 'ShowtimeStep';

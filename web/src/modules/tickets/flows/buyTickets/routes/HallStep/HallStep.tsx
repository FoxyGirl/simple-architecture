import { memo } from 'react';

import { HallCard } from './HallCard';
import { useHallStep } from './logic/useHallStep';

import styles from './HallStep.module.css';

/**
 * The hall step: the catalog halls as selectable cards. Selecting one stores
 * the hall; the shell's footer opens the showtime step. The stored selection
 * marks the card when the visitor comes back to this step.
 */
export const HallStep = memo(() => {
  const {
    hallCards,
    hasHalls,
    isLoading,
    isError,
    isReady,
    errorMessage,
    onSelectHall,
    onRetry,
  } = useHallStep();

  return (
    <section className={styles.step}>
      {isLoading && (
        <p className={styles.status} role="status">
          Loading halls…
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

      {isReady && hasHalls && (
        <div className={styles.halls}>
          {hallCards.map((hall) => (
            <HallCard key={hall.id} {...hall} onSelect={onSelectHall} />
          ))}
        </div>
      )}
    </section>
  );
});

HallStep.displayName = 'HallStep';

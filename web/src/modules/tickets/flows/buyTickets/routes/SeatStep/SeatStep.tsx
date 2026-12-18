import clsx from 'clsx';
import { memo } from 'react';

import { useSeatStep } from './logic/useSeatStep';
import { SeatButton } from './SeatButton';

import styles from './SeatStep.module.css';

/**
 * The seat step: the hall's screen and seat map, with the available,
 * occupied and selected states, the selected-seat counter and the legend.
 * Without the hall or showtime it shows an empty state; seats toggle in the
 * draft for the shell's Next. The presenter owns the cold-map fetch.
 */
export const SeatStep = memo(() => {
  const {
    seatRows,
    hasSeats,
    isLoading,
    isError,
    isReady,
    errorMessage,
    isEmpty,
    selectionLabel,
    onSelectSeat,
    onRetry,
  } = useSeatStep();

  if (isEmpty) {
    return (
      <section className={styles.step}>
        <p className={styles.empty}>
          Choose a hall and showtime first to pick your seats.
        </p>
      </section>
    );
  }

  return (
    <section className={styles.step}>
      {isLoading && (
        <p className={styles.status} role="status">
          Loading seats…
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

      {isReady && hasSeats && (
        <div className={styles.panel}>
          <div className={styles.screenWrap}>
            <span className={styles.screenBar} aria-hidden="true" />
            <span className={styles.screenLabel}>SCREEN</span>
          </div>

          <p className={styles.counter} role="status">
            {selectionLabel}
          </p>

          <div className={styles.rows}>
            {seatRows.map((row) => (
              <div key={row.id} className={styles.row}>
                <span className={styles.rowLabel}>{row.label}</span>

                <div className={styles.seatsRow}>
                  {row.seats.map((seat) => (
                    <SeatButton
                      key={seat.id}
                      {...seat}
                      onSelect={onSelectSeat}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className={styles.legend}>
            <span className={styles.legendItem}>
              <span
                className={clsx(styles.legendSeat, styles.legendAvailable)}
                aria-hidden="true"
              />
              Available
            </span>

            <span className={styles.legendItem}>
              <span
                className={clsx(styles.legendSeat, styles.legendOccupied)}
                aria-hidden="true"
              />
              Occupied
            </span>

            <span className={styles.legendItem}>
              <span
                className={clsx(styles.legendSeat, styles.legendSelected)}
                aria-hidden="true"
              />
              Your seats
            </span>
          </div>
        </div>
      )}
    </section>
  );
});

SeatStep.displayName = 'SeatStep';

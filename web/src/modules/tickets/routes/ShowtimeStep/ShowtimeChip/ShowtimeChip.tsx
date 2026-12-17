import { memo } from 'react';
import clsx from 'clsx';

import type { ShowtimeChipModel } from '../types';

import styles from './ShowtimeChip.module.css';

type ShowtimeChipProps = ShowtimeChipModel & {
  onSelect: (showtimeId: string) => void;
};

/**
 * One selectable screening of the chosen hall: the time above its day, with
 * the stored selection marked when the visitor walks back to this step.
 */
export const ShowtimeChip = memo(
  ({ id, timeLabel, dayLabel, isSelected, onSelect }: ShowtimeChipProps) => (
    <button
      type="button"
      className={clsx(styles.chip, { [styles.selected]: isSelected })}
      aria-label={`Choose showtime ${dayLabel} · ${timeLabel}`}
      aria-pressed={isSelected}
      onClick={() => onSelect(id)}
    >
      <span className={styles.time}>{timeLabel}</span>
      <span className={styles.day}>{dayLabel}</span>
    </button>
  ),
);

ShowtimeChip.displayName = 'ShowtimeChip';

import { memo } from 'react';
import clsx from 'clsx';

import type { SeatRef } from '~/types/tickets';

import type { SeatButtonModel } from '../types';

import styles from './SeatButton.module.css';

type SeatButtonProps = SeatButtonModel & {
  onSelect: (seat: SeatRef) => void;
};

/**
 * One seat of the hall map: an occupied seat is disabled and visually
 * darkened, the selected seat is accented, and an available seat reports its
 * address to the presenter's selection handler.
 */
export const SeatButton = memo(
  ({
    row,
    number,
    label,
    isOccupied,
    isSelected,
    onSelect,
  }: SeatButtonProps) => (
    <button
      type="button"
      className={clsx(styles.seat, {
        [styles.occupied]: isOccupied,
        [styles.selected]: isSelected,
      })}
      aria-label={isOccupied ? `${label} (occupied)` : label}
      aria-pressed={isSelected}
      disabled={isOccupied}
      onClick={() => onSelect({ row, number })}
    />
  ),
);

SeatButton.displayName = 'SeatButton';

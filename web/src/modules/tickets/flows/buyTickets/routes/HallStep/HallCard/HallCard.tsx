import clsx from 'clsx';
import { Check, Clapperboard } from 'lucide-react';
import { memo } from 'react';

import type { HallCardModel } from '../types';

import styles from './HallCard.module.css';

type HallCardProps = HallCardModel & {
  onSelect: (hallId: string) => void;
};

/**
 * One selectable hall of the catalog: its name, geometry and perk tags, with
 * the check disc marking the stored selection when the visitor walks back to
 * this step.
 */
export const HallCard = memo(
  ({ id, name, meta, features, isSelected, onSelect }: HallCardProps) => (
    <button
      type="button"
      className={clsx(styles.card, { [styles.selected]: isSelected })}
      aria-label={`Choose ${name}`}
      aria-pressed={isSelected}
      onClick={() => onSelect(id)}
    >
      <span className={styles.top}>
        <span className={styles.identity}>
          <span className={styles.iconDisc}>
            <Clapperboard size={20} aria-hidden="true" />
          </span>

          <span className={styles.nameCol}>
            <span className={styles.name}>{name}</span>
            <span className={styles.meta}>{meta}</span>
          </span>
        </span>

        {isSelected && (
          <span className={styles.check}>
            <Check size={13} aria-hidden="true" />
          </span>
        )}
      </span>

      <span className={styles.features}>
        {features.map((feature) => (
          <span key={feature} className={styles.feature}>
            {feature}
          </span>
        ))}
      </span>
    </button>
  ),
);

HallCard.displayName = 'HallCard';

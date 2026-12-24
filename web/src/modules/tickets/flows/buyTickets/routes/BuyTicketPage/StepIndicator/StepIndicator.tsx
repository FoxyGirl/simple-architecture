import clsx from 'clsx';
import { Check } from 'lucide-react';
import { memo } from 'react';

import type { StepIndicatorItem } from './types';

import type { BuyTicketStep } from '~/constants';

import styles from './StepIndicator.module.css';

type StepIndicatorProps = {
  items: StepIndicatorItem[];
  onSelectStep: (step: BuyTicketStep) => void;
};

/**
 * The purchase flow's step rail: one item per step in flow order, the
 * completed steps checked, the current step accented and the upcoming steps
 * muted. Every other item is a navigation button; the steps after the first
 * incomplete one are disabled, like the shell's Next button, so the flow
 * cannot be skipped ahead. Purely presentational: the state of every item
 * arrives prepared through props from the shell presenter's `buildStepItems`.
 */
export const StepIndicator = memo(
  ({ items, onSelectStep }: StepIndicatorProps) => {
    return (
      <ol className={styles.steps} aria-label="Purchase steps">
        {items.map((item) => {
          const marker = (
            <>
              <span
                className={clsx(styles.dot, {
                  [styles.dotDone]: item.isDone,
                  [styles.dotCurrent]: item.isCurrent,
                })}
              >
                {item.isDone ? (
                  <Check size={13} aria-hidden="true" />
                ) : (
                  <span className={styles.number}>{item.numberLabel}</span>
                )}
              </span>

              <span
                className={clsx(styles.label, {
                  [styles.labelDone]: item.isDone,
                  [styles.labelCurrent]: item.isCurrent,
                })}
              >
                {item.label}
              </span>
            </>
          );

          return (
            <li key={item.id} className={styles.item}>
              {item.hasConnector && (
                <span
                  className={clsx(styles.connector, {
                    [styles.connectorDone]: item.isConnectorDone,
                  })}
                  aria-hidden="true"
                />
              )}

              {item.isCurrent ? (
                <span className={styles.current} aria-current="step">
                  {marker}
                </span>
              ) : (
                <button
                  type="button"
                  className={styles.link}
                  aria-label={`Go to ${item.label}`}
                  disabled={item.isDisabled}
                  onClick={() => onSelectStep(item.id)}
                >
                  {marker}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    );
  },
);

StepIndicator.displayName = 'StepIndicator';

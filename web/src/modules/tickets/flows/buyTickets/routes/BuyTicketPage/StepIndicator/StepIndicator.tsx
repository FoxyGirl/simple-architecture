import { memo } from 'react';
import clsx from 'clsx';
import { Check } from 'lucide-react';

import type { BuyTicketStep } from '~/constants';

import { useStepIndicator } from './logic/useStepIndicator';

import styles from './StepIndicator.module.css';

type StepIndicatorProps = {
  currentStep: BuyTicketStep;
  onSelectStep: (step: BuyTicketStep) => void;
};

/**
 * The purchase flow's step rail: one item per step in flow order, the
 * completed steps checked, the current step accented and the upcoming steps
 * muted. Every other item is a navigation button, so any step is reachable
 * at any moment; the state of every item arrives prepared from the presenter.
 */
export const StepIndicator = memo(
  ({ currentStep, onSelectStep }: StepIndicatorProps) => {
    const items = useStepIndicator({ currentStep });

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

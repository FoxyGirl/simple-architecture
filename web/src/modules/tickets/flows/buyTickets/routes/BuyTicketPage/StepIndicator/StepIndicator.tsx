import clsx from 'clsx';
import { Check } from 'lucide-react';
import { memo } from 'react';

import type { BuyTicketStep } from '~/constants';

import { useStepIndicator } from './logic/useStepIndicator';

import styles from './StepIndicator.module.css';

type StepIndicatorProps = {
  currentStep: BuyTicketStep;
  hasHall: boolean;
  hasShowtime: boolean;
  hasSeat: boolean;
  onSelectStep: (step: BuyTicketStep) => void;
};

/**
 * The purchase flow's step rail: one item per step in flow order, the
 * completed steps checked, the current step accented and the upcoming steps
 * muted. Every other item is a navigation button; the steps after the first
 * incomplete one are disabled, like the shell's Next button, so the flow
 * cannot be skipped ahead. The state of every item arrives prepared from the
 * presenter.
 */
export const StepIndicator = memo(
  ({
    currentStep,
    hasHall,
    hasShowtime,
    hasSeat,
    onSelectStep,
  }: StepIndicatorProps) => {
    const items = useStepIndicator({
      currentStep,
      hasHall,
      hasShowtime,
      hasSeat,
    });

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

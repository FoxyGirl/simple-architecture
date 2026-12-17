import { memo } from 'react';
import clsx from 'clsx';
import { Check } from 'lucide-react';

import type { BuyTicketStep } from '~/constants';

import { useStepIndicator } from './logic/useStepIndicator';

import styles from './StepIndicator.module.css';

type StepIndicatorProps = {
  currentStep: BuyTicketStep;
};

/**
 * The purchase wizard's step rail: one item per step in wizard order, the
 * completed steps checked, the current step accented and the upcoming steps
 * muted. The state of every item arrives prepared from the presenter.
 */
export const StepIndicator = memo(({ currentStep }: StepIndicatorProps) => {
  const items = useStepIndicator({ currentStep });

  return (
    <ol className={styles.steps} aria-label="Purchase steps">
      {items.map((item) => (
        <li
          key={item.id}
          className={styles.item}
          aria-current={item.isCurrent ? 'step' : undefined}
        >
          {item.hasConnector && (
            <span
              className={clsx(styles.connector, {
                [styles.connectorDone]: item.isConnectorDone,
              })}
              aria-hidden="true"
            />
          )}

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
        </li>
      ))}
    </ol>
  );
});

StepIndicator.displayName = 'StepIndicator';

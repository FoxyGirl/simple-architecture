import { memo } from 'react';
import { Check } from 'lucide-react';

import { Button } from '~/ui-kit/Button';

import { useSummaryStep } from './logic/useSummaryStep';

import styles from './SummaryStep.module.css';

/**
 * The summary step: the show snapshot, the labelled selections with the full
 * seat list and ticket count, and the confirm action. An incomplete draft
 * shows an empty state instead of the confirmation panel. The presenter owns
 * the purchase Task and its outcomes; the View renders the prepared rows and
 * the submitting/error state.
 */
export const SummaryStep = memo(() => {
  const {
    showCard,
    summaryRows,
    hasSummary,
    isSubmitting,
    errorMessage,
    onConfirm,
  } = useSummaryStep();

  if (!hasSummary) {
    return (
      <section className={styles.step}>
        <p className={styles.empty}>
          Complete the previous steps to review and confirm your purchase.
        </p>
      </section>
    );
  }

  return (
    <section className={styles.step}>
      {showCard !== null && (
        <div className={styles.showCard}>
          <div className={styles.poster}>
            {showCard.posterUrl !== null ? (
              <img
                className={styles.posterImage}
                src={showCard.posterUrl}
                alt=""
                loading="lazy"
              />
            ) : (
              <div className={styles.posterFallback} />
            )}
          </div>

          <div className={styles.showInfo}>
            <h2 className={styles.showTitle}>{showCard.showName}</h2>
            <p className={styles.showMeta}>{showCard.meta}</p>
            <p className={styles.showGenres}>{showCard.genres}</p>
          </div>
        </div>
      )}

      <section className={styles.panel} aria-label="Purchase summary">
        {summaryRows.map((row) => (
          <div key={row.id} className={styles.row}>
            <span className={styles.rowLabel}>{row.label}</span>
            <span className={styles.rowValue}>{row.value}</span>
          </div>
        ))}
      </section>

      {errorMessage !== null && (
        <p className={styles.error} role="alert">
          {errorMessage}
        </p>
      )}

      <div className={styles.footer}>
        <Button
          label={isSubmitting ? 'Confirming…' : 'Confirm purchase'}
          icon={<Check size={15} />}
          variant="primary"
          disabled={isSubmitting}
          onClick={onConfirm}
        />
      </div>
    </section>
  );
});

SummaryStep.displayName = 'SummaryStep';

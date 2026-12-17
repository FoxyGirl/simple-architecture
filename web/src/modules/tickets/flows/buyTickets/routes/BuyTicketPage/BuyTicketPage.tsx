import { memo } from 'react';
import { Outlet } from 'react-router-dom';

import { Button } from '~/ui-kit/Button';

import { useBuyTicketPage } from './logic/useBuyTicketPage';
import { StepIndicator } from './StepIndicator';

import styles from './BuyTicketPage.module.css';

/**
 * The purchase flow shell: the step header, the step rail, the routed step
 * body and the Back/Next footer. A missing draft returns home through the
 * presenter; a missing show renders nothing for the frame before the redirect
 * lands.
 */
export const BuyTicketPage = memo(() => {
  const {
    isDraftMissing,
    step,
    overline,
    title,
    subhead,
    backPath,
    nextPath,
    canGoNext,
    hasHall,
    hasShowtime,
    hasSeat,
    onBack,
    onNext,
    onSelectStep,
  } = useBuyTicketPage();

  if (isDraftMissing) return null;

  return (
    <section className={styles.page}>
      <header className={styles.head}>
        <p className={styles.overline}>{overline}</p>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.subhead}>{subhead}</p>
      </header>

      <StepIndicator
        currentStep={step}
        hasHall={hasHall}
        hasShowtime={hasShowtime}
        hasSeat={hasSeat}
        onSelectStep={onSelectStep}
      />

      <div className={styles.stepBody}>
        <Outlet />
      </div>

      <footer className={styles.footer}>
        {backPath !== null && (
          <Button className={styles.backButton} label="Back" onClick={onBack} />
        )}

        {nextPath !== null && (
          <Button
            label="Next"
            variant="primary"
            disabled={!canGoNext}
            onClick={onNext}
          />
        )}
      </footer>
    </section>
  );
});

BuyTicketPage.displayName = 'BuyTicketPage';

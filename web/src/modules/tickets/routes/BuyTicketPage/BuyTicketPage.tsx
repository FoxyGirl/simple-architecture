import { memo } from 'react';
import { Outlet } from 'react-router-dom';

import { useBuyTicketPage } from './logic/useBuyTicketPage';
import { StepIndicator } from './StepIndicator';

import styles from './BuyTicketPage.module.css';

/**
 * The purchase wizard shell: the step header, the step rail and the routed
 * step body. A missing draft returns home through the presenter; a missing
 * show renders nothing for the frame before the redirect lands.
 */
export const BuyTicketPage = memo(() => {
  const { isDraftMissing, step, overline, title, subhead } = useBuyTicketPage();

  if (isDraftMissing) return null;

  return (
    <section className={styles.page}>
      <header className={styles.head}>
        <p className={styles.overline}>{overline}</p>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.subhead}>{subhead}</p>
      </header>

      <StepIndicator currentStep={step} />

      <Outlet />
    </section>
  );
});

BuyTicketPage.displayName = 'BuyTicketPage';

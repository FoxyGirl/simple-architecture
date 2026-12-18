import { ArrowLeft, Ticket } from 'lucide-react';
import { memo } from 'react';
import { Link } from 'react-router-dom';

import { ANALYTICS_PATH } from '~/constants';

import { FunnelPanel } from './FunnelPanel';
import { useAnalyticsTicketsPage } from './logic/useAnalyticsTicketsPage';

import styles from './AnalyticsTicketsPage.module.css';

const TITLE_ID = 'analytics-tickets-page-title';

export const AnalyticsTicketsPage = memo(() => {
  const { isLoading, isError, funnelErrorMessage } = useAnalyticsTicketsPage();

  return (
    <section className={styles.page} aria-labelledby={TITLE_ID}>
      <div className={styles.inner}>
        <header className={styles.head}>
          <p className={styles.eyebrow}>
            <Ticket size={13} aria-hidden="true" />
            <span>TICKETS · ANALYTICS</span>
          </p>

          <h1 id={TITLE_ID} className={styles.headline}>
            Tickets Analytics
          </h1>

          <p className={styles.subhead}>
            The ticket purchase funnel — attempts and identities per stage,
            outcomes, drop-off points, purchase errors and sign-in detours.
          </p>

          <Link className={styles.backLink} to={ANALYTICS_PATH}>
            <ArrowLeft size={14} aria-hidden="true" />
            Back to Analytics
          </Link>
        </header>

        <FunnelPanel
          isLoading={isLoading}
          isError={isError}
          errorMessage={funnelErrorMessage}
        />
      </div>
    </section>
  );
});

AnalyticsTicketsPage.displayName = 'AnalyticsTicketsPage';

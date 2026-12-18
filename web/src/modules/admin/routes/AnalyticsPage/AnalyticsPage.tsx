import { BarChart3 } from 'lucide-react';
import { memo } from 'react';

import { HistoryTimeline } from './HistoryTimeline';
import { useAnalyticsPage } from './logic/useAnalyticsPage';
import { UserListPanel } from './UserListPanel';

import styles from './AnalyticsPage.module.css';

const TITLE_ID = 'analytics-page-title';

export const AnalyticsPage = memo(() => {
  const {
    onSelectUser,
    isUsersLoading,
    isUsersError,
    usersErrorMessage,
    isHistoryLoading,
    isHistoryError,
    historyErrorMessage,
  } = useAnalyticsPage();

  return (
    <section className={styles.page} aria-labelledby={TITLE_ID}>
      <div className={styles.inner}>
        <header className={styles.head}>
          <p className={styles.eyebrow}>
            <BarChart3 size={13} aria-hidden="true" />
            <span>ANALYTICS</span>
          </p>

          <h1 id={TITLE_ID} className={styles.headline}>
            Analytics
          </h1>

          <p className={styles.subhead}>
            Recorded events grouped by identity — users first, then anonymous
            visitors.
          </p>
        </header>

        <div className={styles.body}>
          <UserListPanel
            isUsersLoading={isUsersLoading}
            isUsersError={isUsersError}
            usersErrorMessage={usersErrorMessage}
            onSelectUser={onSelectUser}
          />

          <HistoryTimeline
            isHistoryLoading={isHistoryLoading}
            isHistoryError={isHistoryError}
            historyErrorMessage={historyErrorMessage}
          />
        </div>
      </div>
    </section>
  );
});

AnalyticsPage.displayName = 'AnalyticsPage';

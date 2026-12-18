import { LogOut, Tv } from 'lucide-react';
import { Link } from 'react-router-dom';

import { useFeatureFlag } from '~/libs/featureFlags';

import {
  ANALYTICS_PATH,
  ANALYTICS_TICKETS_PATH,
  FEATURE_FLAG,
  HOME_PATH,
  TICKETS_PATH,
} from '~/constants';

import { Button } from '~/ui-kit/Button';
import { GuestAction } from './GuestAction';
import { useAccountBar } from './logic/useAccountBar';

import styles from './AccountBar.module.css';

export const AccountBar = () => {
  const { account, isAnalyticsViewer, onLogout } = useAccountBar();
  const canBuyTicket = useFeatureFlag(FEATURE_FLAG.BUY_TICKET);

  return (
    <header className={styles.bar}>
      <div className={styles.inner}>
        <Link className={styles.brand} to={HOME_PATH}>
          <Tv className={styles.brandIcon} size={18} aria-hidden="true" />
          <span className={styles.brandText}>ScreenScout</span>
        </Link>

        {account.kind === 'user' ? (
          <div className={styles.account}>
            {canBuyTicket && (
              <Link className={styles.accountBarLink} to={TICKETS_PATH}>
                My Tickets
              </Link>
            )}

            {isAnalyticsViewer && (
              <Link className={styles.accountBarLink} to={ANALYTICS_PATH}>
                Analytics
              </Link>
            )}

            {isAnalyticsViewer && canBuyTicket && (
              <Link
                className={styles.accountBarLink}
                to={ANALYTICS_TICKETS_PATH}
              >
                Tickets Analytics
              </Link>
            )}

            <span className={styles.email}>{account.email}</span>

            <Button
              type="button"
              label="Logout"
              icon={<LogOut size={13} />}
              onClick={onLogout}
            />
          </div>
        ) : (
          <GuestAction />
        )}
      </div>
    </header>
  );
};

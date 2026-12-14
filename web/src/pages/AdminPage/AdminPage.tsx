import { memo } from 'react';
import { ShieldCheck, TriangleAlert } from 'lucide-react';

import { AdminSidePanel } from './AdminSidePanel';
import { FlagListPanel } from './FlagListPanel';
import { useAdminPage } from './logic/useAdminPage';

import styles from './AdminPage.module.css';

const TITLE_ID = 'admin-page-title';
const SKELETON_ROWS = [0, 1, 2];

export const AdminPage = memo(() => {
  const { isLoading, isError, errorMessage, isAdmin } = useAdminPage();

  return (
    <section className={styles.page} aria-labelledby={TITLE_ID}>
      <div className={styles.inner}>
        <header className={styles.head}>
          <p className={styles.eyebrow}>
            <ShieldCheck size={13} aria-hidden="true" />
            <span>ADMIN PANEL</span>
          </p>

          <h1 id={TITLE_ID} className={styles.headline}>
            Feature flags
          </h1>

          <p className={styles.subhead}>
            Manage the server-side flags every client reads. Changes apply
            immediately.
          </p>
        </header>

        {isLoading && (
          <div className={styles.statusPanel} role="status">
            <p className={styles.statusText}>Loading feature flags…</p>

            <div className={styles.skeletons} aria-hidden="true">
              {SKELETON_ROWS.map((row) => (
                <div key={row} className={styles.skeletonRow}>
                  <span className={styles.skeletonBars}>
                    <span className={styles.skeletonName} />
                    <span className={styles.skeletonType} />
                  </span>
                  <span className={styles.skeletonToggle} />
                </div>
              ))}
            </div>
          </div>
        )}
        {!isLoading && isError && (
          <div className={styles.errorPanel} role="alert">
            <span className={styles.errorIcon} aria-hidden="true">
              <TriangleAlert size={22} />
            </span>
            <h2 className={styles.errorTitle}>
              Couldn&apos;t load feature flags
            </h2>
            <p className={styles.errorText}>{errorMessage}</p>
          </div>
        )}
        {!isLoading && !isError && (
          <div className={styles.body}>
            <FlagListPanel />

            {isAdmin && <AdminSidePanel />}
          </div>
        )}
      </div>
    </section>
  );
});

AdminPage.displayName = 'AdminPage';

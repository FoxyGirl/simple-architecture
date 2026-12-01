import { ShieldCheck, TriangleAlert } from 'lucide-react';

import { useAdminPage } from './logic/useAdminPage';

import styles from './AdminPage.module.css';

const TITLE_ID = 'admin-page-title';
const SKELETON_ROWS = [0, 1, 2];

export const AdminPage = () => {
  const { flags, flagCount, isLoading, isError, errorMessage, onToggleFlag } =
    useAdminPage();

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

        {isLoading ? (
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
        ) : isError ? (
          <div className={styles.errorPanel} role="alert">
            <span className={styles.errorIcon} aria-hidden="true">
              <TriangleAlert size={22} />
            </span>
            <h2 className={styles.errorTitle}>
              Couldn&apos;t load feature flags
            </h2>
            <p className={styles.errorText}>{errorMessage}</p>
          </div>
        ) : (
          <div className={styles.panel}>
            <div className={styles.panelHead}>
              <div className={styles.panelHeadLeft}>
                <h2 className={styles.panelTitle}>All flags</h2>
                <span className={styles.countPill}>{flagCount}</span>
              </div>
              <span className={styles.panelHint}>Boolean values</span>
            </div>

            <ul className={styles.flagList}>
              {flags.map(({ name, value }) => (
                <li key={name} className={styles.flagRow}>
                  <span className={styles.flagIdentity}>
                    <span className={styles.flagName}>{name}</span>
                    <span className={styles.flagType}>boolean</span>
                  </span>

                  <label className={styles.toggle}>
                    <input
                      type="checkbox"
                      className={styles.toggleInput}
                      checked={value}
                      onChange={(event) =>
                        onToggleFlag(name, event.currentTarget.checked)
                      }
                      aria-label={name}
                    />
                    <span className={styles.toggleTrack} aria-hidden="true" />
                  </label>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
};

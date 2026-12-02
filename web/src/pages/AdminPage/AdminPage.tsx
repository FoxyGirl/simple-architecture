import { ShieldCheck, TriangleAlert } from 'lucide-react';

import { AdminSidePanel } from './AdminSidePanel';
import { DeleteFlagDialog } from './DeleteFlagDialog';
import { FlagListPanel } from './FlagListPanel';
import { useAdminPage } from './logic/useAdminPage';

import styles from './AdminPage.module.css';

const TITLE_ID = 'admin-page-title';
const SKELETON_ROWS = [0, 1, 2];

export const AdminPage = () => {
  const {
    flags,
    flagCount,
    isLoading,
    isError,
    errorMessage,
    isAdmin,
    adminEmail,
    flagToDelete,
    newFlagName,
    newFlagValue,
    isSubmitting,
    canSubmit,
    onToggleFlag,
    onRequestDelete,
    onCancelDelete,
    onConfirmDelete,
    onNameChange,
    onInitialValueChange,
    onCreateFlag,
  } = useAdminPage();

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
          <div className={styles.body}>
            <FlagListPanel
              flags={flags}
              flagCount={flagCount}
              isAdmin={isAdmin}
              onToggleFlag={onToggleFlag}
              onRequestDelete={onRequestDelete}
            />

            {isAdmin && (
              <AdminSidePanel
                adminEmail={adminEmail}
                name={newFlagName}
                value={newFlagValue}
                isSubmitting={isSubmitting}
                canSubmit={canSubmit}
                onNameChange={onNameChange}
                onValueChange={onInitialValueChange}
                onSubmit={onCreateFlag}
              />
            )}
          </div>
        )}
      </div>

      {isAdmin && flagToDelete !== null && (
        <DeleteFlagDialog
          flagName={flagToDelete}
          onCancel={onCancelDelete}
          onConfirm={onConfirmDelete}
        />
      )}
    </section>
  );
};

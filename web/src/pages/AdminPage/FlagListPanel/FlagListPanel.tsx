import { memo } from 'react';
import { Trash2 } from 'lucide-react';

import { AdminToggle } from '../components/AdminToggle';

import { DeleteFlagDialog } from './DeleteFlagDialog';
import { useFlagListPanel } from './logic/useFlagListPanel';

import styles from './FlagListPanel.module.css';

/** The flag list panel: one row per flag with its toggle and, for the
 * admin, the per-row delete action. The panel owns the delete-confirmation
 * selection and renders the dialog itself. */
export const FlagListPanel = memo(() => {
  const {
    flags,
    flagToDelete,
    isAdmin,
    onRequestDelete,
    onCancelDelete,
    onToggleFlag,
  } = useFlagListPanel();

  return (
    <div className={styles.panel}>
      <div className={styles.panelHead}>
        <div className={styles.panelHeadLeft}>
          <h2 className={styles.panelTitle}>All flags</h2>
          <span className={styles.countPill}>{flags.length}</span>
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

            <span className={styles.flagActions}>
              <AdminToggle
                label={name}
                checked={value}
                onChange={(next) => onToggleFlag(name, next)}
              />

              {isAdmin && (
                <button
                  type="button"
                  className={styles.deleteButton}
                  onClick={() => onRequestDelete(name)}
                  aria-label={`Delete ${name}`}
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              )}
            </span>
          </li>
        ))}
      </ul>

      {isAdmin && flagToDelete !== null && (
        <DeleteFlagDialog flagName={flagToDelete} onClose={onCancelDelete} />
      )}
    </div>
  );
});

FlagListPanel.displayName = 'FlagListPanel';

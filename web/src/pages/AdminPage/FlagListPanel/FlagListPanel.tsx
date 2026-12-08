import { memo } from 'react';
import { Trash2 } from 'lucide-react';

import { AdminToggle } from '../components/AdminToggle';
import type { FeatureFlagRow } from '../types';

import styles from './FlagListPanel.module.css';

type FlagListPanelProps = {
  flags: FeatureFlagRow[];
  isAdmin: boolean;
  onToggleFlag: (name: string, value: boolean) => void;
  onRequestDelete: (name: string) => void;
};

/** The flag list panel: one row per flag with its toggle and, for the
 * admin, the per-row delete action. */
export const FlagListPanel = memo(
  ({ flags, isAdmin, onToggleFlag, onRequestDelete }: FlagListPanelProps) => (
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
    </div>
  ),
);

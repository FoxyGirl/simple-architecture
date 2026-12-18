import { ShieldCheck } from 'lucide-react';
import { memo } from 'react';

import { CreateFlagPanel } from '../CreateFlagPanel';

import styles from './AdminSidePanel.module.css';

/** The admin-only side column: the creation form plus the session badge and
 * the server-memory note from the design. */
export const AdminSidePanel = memo(() => (
  <aside className={styles.side}>
    <CreateFlagPanel />

    <div className={styles.identityCard}>
      <span className={styles.identityIcon} aria-hidden="true">
        <ShieldCheck size={17} />
      </span>
      <span className={styles.identityOverline}>ADMIN SESSION</span>
    </div>

    <p className={styles.memoryNote}>
      Flags are stored in server memory and reset when the server restarts.
    </p>
  </aside>
));

AdminSidePanel.displayName = 'AdminSidePanel';

import type { ChangeEvent, FormEvent } from 'react';
import { ShieldCheck } from 'lucide-react';

import { CreateFlagPanel } from '../CreateFlagPanel';

import styles from './AdminSidePanel.module.css';

type AdminSidePanelProps = {
  adminEmail: string;
  name: string;
  value: boolean;
  isSubmitting: boolean;
  canSubmit: boolean;
  onNameChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onValueChange: (value: boolean) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

/** The admin-only side column: the creation form plus the session identity
 * and the server-memory note from the design. */
export const AdminSidePanel = ({
  adminEmail,
  name,
  value,
  isSubmitting,
  canSubmit,
  onNameChange,
  onValueChange,
  onSubmit,
}: AdminSidePanelProps) => (
  <aside className={styles.side}>
    <CreateFlagPanel
      name={name}
      value={value}
      isSubmitting={isSubmitting}
      canSubmit={canSubmit}
      onNameChange={onNameChange}
      onValueChange={onValueChange}
      onSubmit={onSubmit}
    />

    <div className={styles.identityCard}>
      <span className={styles.identityIcon} aria-hidden="true">
        <ShieldCheck size={17} />
      </span>
      <span className={styles.identityText}>
        <span className={styles.identityOverline}>ADMIN SESSION</span>
        <span className={styles.identityEmail}>{adminEmail}</span>
      </span>
    </div>

    <p className={styles.memoryNote}>
      Flags are stored in server memory and reset when the server restarts.
    </p>
  </aside>
);

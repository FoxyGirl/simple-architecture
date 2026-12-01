import type { ChangeEvent, FormEvent } from 'react';
import { Plus } from 'lucide-react';

import { AdminToggle } from '../components/AdminToggle';

import styles from './CreateFlagPanel.module.css';

type CreateFlagPanelProps = {
  name: string;
  value: boolean;
  isSubmitting: boolean;
  canSubmit: boolean;
  onNameChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onValueChange: (value: boolean) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

/** The admin-only creation form: flag name, initial boolean value and the
 * submit action. The Presenter owns the draft, validation and submission. */
export const CreateFlagPanel = ({
  name,
  value,
  isSubmitting,
  canSubmit,
  onNameChange,
  onValueChange,
  onSubmit,
}: CreateFlagPanelProps) => (
  <form className={styles.createPanel} onSubmit={onSubmit} noValidate>
    <div className={styles.createHead}>
      <h2 className={styles.createTitle}>Create a feature flag</h2>
      <p className={styles.createHint}>
        Use camelCase, for example isCommentsEnabled.
      </p>
    </div>

    <input
      className={styles.nameInput}
      type="text"
      value={name}
      onChange={onNameChange}
      placeholder="isFeatureEnabled"
      aria-label="Flag name"
      autoComplete="off"
      spellCheck={false}
    />

    <div className={styles.createValueRow}>
      <span className={styles.createValueLabel}>Initial value</span>
      <span className={styles.createValueControls}>
        <span className={styles.createValueState}>{value ? 'On' : 'Off'}</span>
        <AdminToggle
          label="Initial value"
          checked={value}
          onChange={onValueChange}
        />
      </span>
    </div>

    <button type="submit" className={styles.createButton} disabled={!canSubmit}>
      <Plus size={16} aria-hidden="true" />
      {isSubmitting ? 'Creating…' : 'Create flag'}
    </button>
  </form>
);

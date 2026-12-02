import { Trash2 } from 'lucide-react';

import { Modal } from '~/ui-kit/Modal';

import styles from './DeleteFlagDialog.module.css';

type DeleteFlagDialogProps = {
  flagName: string;
  onCancel: () => void;
  onConfirm: () => void;
};

/**
 * The AdminPage delete confirmation: a light-toned shared Modal naming the
 * flag, with Cancel and Delete actions. Opening, closing and the actual
 * deletion stay with the page Presenter.
 */
export const DeleteFlagDialog = ({
  flagName,
  onCancel,
  onConfirm,
}: DeleteFlagDialogProps) => (
  <Modal label={`Delete ${flagName}`} tone="light" onClose={onCancel}>
    <div className={styles.content}>
      <header className={styles.head}>
        <span className={styles.icon} aria-hidden="true">
          <Trash2 size={19} />
        </span>
        <h2 className={styles.title}>Delete {flagName}?</h2>
      </header>

      <p className={styles.description}>
        This removes the flag from the server for every client. This action
        cannot be undone.
      </p>

      <div className={styles.actions}>
        <button type="button" className={styles.cancel} onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className={styles.confirm} onClick={onConfirm}>
          <Trash2 size={15} aria-hidden="true" />
          Delete
        </button>
      </div>
    </div>
  </Modal>
);

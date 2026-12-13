import { Trash2 } from 'lucide-react';

import { Modal } from '~/ui-kit/Modal';

import { useDeleteFlagDialog } from './logic/useDeleteFlagDialog';

import styles from './DeleteFlagDialog.module.css';

type DeleteFlagDialogProps = {
  flagName: string;
  onClose: () => void;
};

/**
 * The AdminPage delete confirmation: a light-toned shared Modal naming the
 * flag, with Cancel and Delete actions. Opening and closing stay with the page
 * Presenter; the dialog's own Presenter owns the confirmed delete.
 */
export const DeleteFlagDialog = ({
  flagName,
  onClose,
}: DeleteFlagDialogProps) => {
  const { dialogLabel, title, onCancel, onConfirm } = useDeleteFlagDialog({
    flagName,
    onClose,
  });

  return (
    <Modal label={dialogLabel} tone="light" onClose={onCancel}>
      <div className={styles.content}>
        <header className={styles.head}>
          <span className={styles.icon} aria-hidden="true">
            <Trash2 size={19} />
          </span>
          <h2 className={styles.title}>{title}</h2>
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
};

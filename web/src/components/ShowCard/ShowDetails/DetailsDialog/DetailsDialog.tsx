import { Globe } from 'lucide-react';

import { Button } from '~/ui-kit/Button';
import { Modal } from '~/ui-kit/Modal';

import type { DetailsDialogProps } from './types';

import styles from './DetailsDialog.module.css';

/**
 * The show-details dialog: the summary its presenter prepared plus the footer
 * action that opens the web-channel dialog on top of it. Purely
 * presentational — every value and handler arrives through props.
 */
export const DetailsDialog = ({
  showName,
  summary,
  hasWebChannel,
  onClose,
  onOpenWebChannel,
}: DetailsDialogProps) => (
  <Modal label={showName} onClose={onClose}>
    <h2 className={styles.title}>{showName}</h2>

    <h3 className={styles.about}>About the show</h3>

    <p className={styles.summary}>{summary}</p>

    {hasWebChannel && (
      <div className={styles.footer}>
        <Button
          label="Web channel"
          variant="primary"
          icon={<Globe size={13} />}
          onClick={onOpenWebChannel}
        />
      </div>
    )}
  </Modal>
);

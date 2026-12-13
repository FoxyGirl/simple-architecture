import { Modal } from '~/ui-kit/Modal';

import type { WebChannelDialogProps } from './types';

import styles from './WebChannelDialog.module.css';

const NO_DATA = '—';
const label = 'Web Channel';

/**
 * The web-channel dialog, opened from the details dialog's footer and stacked
 * on top of it: the channel name plus its country and official site. The
 * TVmaze `id` is deliberately not part of the prepared details.
 */
export const WebChannelDialog = ({
  details,
  onClose,
  onSiteClick,
}: WebChannelDialogProps) => (
  <Modal label={label} onClose={onClose}>
    <h2 className={styles.title}>{`${label}: ${details.name}`}</h2>

    <dl className={styles.facts}>
      <div className={styles.fact}>
        <dt className={styles.label}>Country</dt>
        <dd className={styles.value}>{details.country}</dd>
      </div>

      <div className={styles.fact}>
        <dt className={styles.label}>Official site</dt>
        <dd className={styles.value}>
          {details.hasSite ? (
            <a
              className={styles.link}
              href={details.site}
              target="_blank"
              rel="noreferrer"
              onClick={onSiteClick}
            >
              {details.site}
            </a>
          ) : (
            NO_DATA
          )}
        </dd>
      </div>
    </dl>
  </Modal>
);

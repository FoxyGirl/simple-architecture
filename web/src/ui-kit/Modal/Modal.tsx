import clsx from 'clsx';
import { X } from 'lucide-react';
import { memo } from 'react';
import { createPortal } from 'react-dom';

import type { ModalProps } from './types';

import { useModal } from './logic/useModal';

import styles from './Modal.module.css';

/**
 * The shared Modal primitive: a scrimmed dialog that hosts any content the
 * caller composes. It stays presentational — mounting, content and the close
 * handler come in through props, while the behavior lives in its presenter.
 */
export const Modal = memo((props: ModalProps) => {
  const { handleOverlayClick } = useModal(props);

  return createPortal(
    <div className={styles.overlay} onClick={handleOverlayClick}>
      <div
        className={clsx(styles.panel, {
          [styles.panelLight]: props.tone === 'light',
        })}
        role="dialog"
        aria-modal="true"
        aria-label={props.label}
      >
        <button
          className={clsx(styles.close, {
            [styles.closeLight]: props.tone === 'light',
          })}
          type="button"
          onClick={props.onClose}
          aria-label="Close"
        >
          <X size={18} aria-hidden="true" />
        </button>

        {props.children}
      </div>
    </div>,
    document.body,
  );
});

Modal.displayName = 'Modal';

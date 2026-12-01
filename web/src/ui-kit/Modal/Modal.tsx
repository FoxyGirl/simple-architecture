import { X } from 'lucide-react';
import { createPortal } from 'react-dom';

import { useModal } from './logic/useModal';

import type { ModalProps } from './types';
import styles from './Modal.module.css';

/**
 * The shared Modal primitive: a scrimmed dialog that hosts any content the
 * caller composes. It stays presentational — mounting, content and the close
 * handler come in through props, while the behavior lives in its presenter.
 */
export const Modal = (props: ModalProps) => {
  const { handleOverlayClick } = useModal(props);

  return createPortal(
    <div className={styles.overlay} onClick={handleOverlayClick}>
      <div
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-label={props.label}
      >
        <button
          className={styles.close}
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
};

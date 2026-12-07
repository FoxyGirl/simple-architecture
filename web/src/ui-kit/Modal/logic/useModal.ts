import type { MouseEvent } from 'react';

import { useKeyboard } from '~/libs/keyboardManager';

import type { ModalProps } from '../types';

/**
 * The Modal presenter owns the behavior its View must not perform itself:
 * it registers Escape through the shared keyboard manager (the manager keeps
 * a stack, so the last opened modal closes first) and closes the dialog only
 * when the click lands on the scrim, not on the content inside it.
 */
export const useModal = ({ onClose }: ModalProps) => {
  useKeyboard({ key: 'Escape', callback: onClose });

  const handleOverlayClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return { handleOverlayClick };
};

import type { ReactNode } from 'react';

/**
 * Presentational modal props: the content it hosts, an optional accessible
 * name for the dialog and the close handler its host owns — mounting, open
 * state and the decision to close stay with the caller.
 */
export type ModalProps = {
  children: ReactNode;
  label?: string;
  onClose: () => void;
};

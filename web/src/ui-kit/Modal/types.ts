import type { ReactNode } from 'react';

/**
 * The modal surface tone: the app's dark surface is the default, while the
 * light tone themes the panel and close control with the admin light tokens.
 * The scrim is shared by both tones.
 */
export type ModalTone = 'dark' | 'light';

/**
 * Presentational modal props: the content it hosts, an optional accessible
 * name for the dialog, the surface tone and the close handler its host owns —
 * mounting, open state and the decision to close stay with the caller.
 */
export type ModalProps = {
  children: ReactNode;
  label?: string;
  tone?: ModalTone;
  onClose: () => void;
};

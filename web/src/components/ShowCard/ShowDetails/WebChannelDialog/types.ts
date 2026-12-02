import type { WebChannelDetails } from '../types';

/**
 * Presentational web-channel dialog props: the narrowed channel block the
 * card's presenter prepared (never the raw TVmaze `id`) and the handler that
 * closes it.
 */
export type WebChannelDialogProps = {
  details: WebChannelDetails;
  onClose: () => void;
};

import type { WebChannelDetails } from '../types';

/**
 * Presentational web-channel dialog props: the narrowed channel block the
 * card's presenter prepared (never the raw TVmaze `id`), the handler that
 * closes it and the analytics handler wired to the external site link.
 */
export type WebChannelDialogProps = {
  details: WebChannelDetails;
  onClose: () => void;
  onSiteClick: () => void;
};

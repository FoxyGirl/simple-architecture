/**
 * Presentational details-dialog props: the card's presenter prepares every
 * value the dialog renders — including the display-ready summary and whether
 * the web-channel action shows.
 */
export type DetailsDialogProps = {
  showName: string;
  summary: string;
  hasWebChannel: boolean;
  onClose: () => void;
  onOpenWebChannel: () => void;
};

import { Eye } from 'lucide-react';

import { isShowDetailsEnabled } from '~/constants';

import { useShowDetails } from './logic/useShowDetails';

import type { ShowDetailsProps } from './types';

import { DetailsDialog } from './DetailsDialog';
import { WebChannelDialog } from './WebChannelDialog';

import styles from './ShowDetails.module.css';

/**
 * The show-details feature: the poster trigger plus the details dialog and the
 * web-channel dialog stacked on it. `isShowDetailsEnabled` is read only here —
 * when it is off the whole feature renders nothing, and the card never learns
 * that it exists.
 */
export const ShowDetails = ({ show }: ShowDetailsProps) => {
  const {
    isDetailsOpen,
    isWebChannelOpen,
    detailsSummary,
    hasWebChannel,
    webChannel,
    openDetails,
    closeDetails,
    openWebChannel,
    closeWebChannel,
  } = useShowDetails(show);

  if (!isShowDetailsEnabled) {
    return null;
  }

  return (
    <>
      <button
        className={styles.viewDetails}
        type="button"
        aria-label={`View details for ${show.name}`}
        onClick={openDetails}
      >
        <Eye size={15} aria-hidden="true" />
        View details
      </button>

      {isDetailsOpen && (
        <DetailsDialog
          showName={show.name}
          summary={detailsSummary}
          hasWebChannel={hasWebChannel}
          onClose={closeDetails}
          onOpenWebChannel={openWebChannel}
        />
      )}

      {isWebChannelOpen && (
        <WebChannelDialog details={webChannel} onClose={closeWebChannel} />
      )}
    </>
  );
};

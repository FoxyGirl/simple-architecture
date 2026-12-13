import { Eye } from 'lucide-react';

import { useShowDetails } from './logic/useShowDetails';

import type { ShowDetailsProps } from './types';

import { DetailsDialog } from './DetailsDialog';
import { WebChannelDialog } from './WebChannelDialog';

import styles from './ShowDetails.module.css';

/**
 * The show-details feature: the poster trigger plus the details dialog and the
 * web-channel dialog stacked on it. The live `isShowDetailsEnabled` flag is
 * prepared by the presenter — when it is off the whole feature renders
 * nothing, and the card never learns that it exists.
 */
export const ShowDetails = ({
  showId,
  showName,
  summary,
  webChannel,
}: ShowDetailsProps) => {
  const {
    isEnabled,
    isDetailsOpen,
    isWebChannelOpen,
    detailsSummary,
    hasWebChannel,
    webChannel: preparedWebChannel,
    openDetails,
    closeDetails,
    openWebChannel,
    closeWebChannel,
    onSiteClick,
  } = useShowDetails({ showId, showName, summary, webChannel });

  if (!isEnabled) {
    return null;
  }

  return (
    <>
      <button
        className={styles.viewDetails}
        type="button"
        aria-label={`View details for ${showName}`}
        onClick={openDetails}
      >
        <Eye size={15} aria-hidden="true" />
        View details
      </button>

      {isDetailsOpen && (
        <DetailsDialog
          showName={showName}
          summary={detailsSummary}
          hasWebChannel={hasWebChannel}
          onClose={closeDetails}
          onOpenWebChannel={openWebChannel}
        />
      )}

      {isWebChannelOpen && (
        <WebChannelDialog
          details={preparedWebChannel}
          onClose={closeWebChannel}
          onSiteClick={onSiteClick}
        />
      )}
    </>
  );
};

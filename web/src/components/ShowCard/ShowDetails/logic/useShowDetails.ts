import { useState } from 'react';

import { useFeatureFlag } from '~/libs/featureFlags';

import { formatCountry, formatSummary } from '~/utils';

import type { ShowDetailsProps, WebChannelDetails } from '../types';

const NO_DATA = '—';
const NO_SUMMARY = 'No summary available.';

type UseShowDetailsParams = Pick<ShowDetailsProps, 'summary' | 'webChannel'>;

/**
 * The ShowDetails presenter owns the transient dialog state, reads the live
 * show-details flag and prepares everything both dialogs render: the
 * display-ready summary and the narrowed web-channel block (never its id).
 */
export const useShowDetails = ({
  summary,
  webChannel,
}: UseShowDetailsParams) => {
  const isEnabled = useFeatureFlag('isShowDetailsEnabled');
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isWebChannelOpen, setIsWebChannelOpen] = useState(false);

  const formattedSummary = isDetailsOpen ? formatSummary(summary) : '';
  const preparedWebChannel: WebChannelDetails = {
    name: webChannel?.name ?? NO_DATA,
    country: formatCountry(webChannel?.country),
    site: webChannel?.officialSite ?? '',
    hasSite: Boolean(webChannel?.officialSite),
  };

  const openDetails = () => setIsDetailsOpen(true);
  const closeDetails = () => {
    setIsDetailsOpen(false);
    setIsWebChannelOpen(false);
  };
  const openWebChannel = () => setIsWebChannelOpen(true);
  const closeWebChannel = () => setIsWebChannelOpen(false);

  return {
    isEnabled,
    isDetailsOpen,
    isWebChannelOpen,
    detailsSummary:
      isDetailsOpen && !formattedSummary ? NO_SUMMARY : formattedSummary,
    hasWebChannel: Boolean(webChannel),
    webChannel: preparedWebChannel,
    openDetails,
    closeDetails,
    openWebChannel,
    closeWebChannel,
  };
};

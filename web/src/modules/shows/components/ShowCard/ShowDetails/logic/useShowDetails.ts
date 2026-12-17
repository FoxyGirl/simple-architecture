import { useState } from 'react';

import {
  trackShowDetailsOpen,
  trackShowExternalLinkClick,
} from '~/libs/analytics';
import { useFeatureFlag } from '~/libs/featureFlags';

import { FEATURE_FLAG } from '~/constants';
import { formatCountry } from '~/utils/show-format/formatCountry';
import { formatSummary } from '~/utils/show-format/formatSummary';

import type { ShowDetailsProps, WebChannelDetails } from '../types';
import { getDetailsSummary } from './utils/getDetailsSummary';

const NO_DATA = '—';

type UseShowDetailsParams = Pick<
  ShowDetailsProps,
  'showId' | 'showName' | 'summary' | 'webChannel'
>;

/**
 * The ShowDetails presenter owns the transient dialog state, reads the live
 * show-details flag and prepares everything both dialogs render: the
 * display-ready summary and the narrowed web-channel block (never its id).
 * Opening the details and clicking the channel's external site link are
 * recorded as analytics events with the show identity — fire-and-forget,
 * the dialogs open either way.
 */
export const useShowDetails = ({
  showId,
  showName,
  summary,
  webChannel,
}: UseShowDetailsParams) => {
  const isEnabled = useFeatureFlag(FEATURE_FLAG.SHOW_DETAILS);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isWebChannelOpen, setIsWebChannelOpen] = useState(false);

  const formattedSummary = isDetailsOpen ? formatSummary(summary) : '';
  const preparedWebChannel: WebChannelDetails = {
    name: webChannel?.name ?? NO_DATA,
    country: formatCountry(webChannel?.country),
    site: webChannel?.officialSite ?? '',
    hasSite: Boolean(webChannel?.officialSite),
  };

  const openDetails = () => {
    trackShowDetailsOpen({ id: showId, name: showName });
    setIsDetailsOpen(true);
  };
  const closeDetails = () => {
    setIsDetailsOpen(false);
    setIsWebChannelOpen(false);
  };
  const openWebChannel = () => setIsWebChannelOpen(true);
  const closeWebChannel = () => setIsWebChannelOpen(false);
  const onSiteClick = () => {
    trackShowExternalLinkClick(
      { id: showId, name: showName },
      preparedWebChannel.site,
    );
  };
  const detailsSummary = getDetailsSummary({
    isDetailsOpen,
    summary: formattedSummary,
  });

  return {
    isEnabled,
    isDetailsOpen,
    isWebChannelOpen,
    detailsSummary,
    hasWebChannel: Boolean(webChannel),
    webChannel: preparedWebChannel,
    openDetails,
    closeDetails,
    openWebChannel,
    closeWebChannel,
    onSiteClick,
  };
};

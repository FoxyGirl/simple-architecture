import { useState } from 'react';

import { useFeatureFlag } from '~/libs/featureFlags';

import { formatCountry, formatSummary } from '~/utils';

import type { Show } from '~/types';
import type { WebChannelDetails } from '../types';

const NO_DATA = '—';
const NO_SUMMARY = 'No summary available.';

/**
 * The ShowDetails presenter owns the transient dialog state, reads the live
 * show-details flag and prepares everything both dialogs render: the
 * display-ready summary and the narrowed web-channel block (never its id).
 */
export const useShowDetails = (show: Show) => {
  const isEnabled = useFeatureFlag('isShowDetailsEnabled');
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isWebChannelOpen, setIsWebChannelOpen] = useState(false);

  const summary = isDetailsOpen ? formatSummary(show.summary) : '';
  const webChannel: WebChannelDetails = {
    name: show.webChannel?.name ?? NO_DATA,
    country: formatCountry(show.webChannel?.country),
    site: show.webChannel?.officialSite ?? '',
    hasSite: Boolean(show.webChannel?.officialSite),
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
    detailsSummary: isDetailsOpen && !summary ? NO_SUMMARY : summary,
    hasWebChannel: Boolean(show.webChannel),
    webChannel,
    openDetails,
    closeDetails,
    openWebChannel,
    closeWebChannel,
  };
};

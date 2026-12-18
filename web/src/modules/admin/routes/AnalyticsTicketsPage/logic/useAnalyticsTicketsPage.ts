import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import { useFeatureFlag } from '~/libs/featureFlags';

import { selectAnalyticsFunnelStatus } from '~/store/analytics';

import { loadFunnel } from './tasks/loadFunnel';

import { isFailed } from '~/utils/request-state/isFailed';

import { FEATURE_FLAG, HOME_PATH, STATUS } from '~/constants';

/**
 * The tickets analytics presenter: runs the funnel Task once on mount, keeps
 * the failed run's message locally and exposes the settled request flags the
 * FunnelPanel renders. The page is reachable only to signed-in viewer emails;
 * like the My Tickets page, the buy-ticket flag is a client-side gate — when
 * it is off the presenter replaces the route with Home.
 */
export const useAnalyticsTicketsPage = () => {
  const navigate = useNavigate();
  const canBuyTicket = useFeatureFlag(FEATURE_FLAG.BUY_TICKET);
  const funnelStatus = useSelector(selectAnalyticsFunnelStatus);
  const [funnelErrorMessage, setFunnelErrorMessage] = useState<string | null>(
    null,
  );
  const hasFetched = useRef(false);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    void (async () => {
      const result = await loadFunnel();

      if (result.status === STATUS.ERROR) {
        setFunnelErrorMessage(result.message);
      }
    })();
  }, []);

  useEffect(() => {
    if (!canBuyTicket) {
      navigate(HOME_PATH, { replace: true });
    }
  }, [canBuyTicket, navigate]);

  const isLoading = funnelStatus === STATUS.LOADING;
  const hasFunnelError = funnelStatus === STATUS.ERROR;
  const isError = isFailed({ isLoading, isError: hasFunnelError });

  return {
    isLoading,
    isError,
    funnelErrorMessage,
  };
};

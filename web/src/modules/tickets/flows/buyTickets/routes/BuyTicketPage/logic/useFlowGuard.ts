import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { useFeatureFlag } from '~/libs/featureFlags';

import { FEATURE_FLAG, HOME_PATH } from '~/constants';

/**
 * The purchase-flow guard: sends the visitor home when the flow flag is off
 * or the draft show is missing (a directly opened or reloaded flow has no
 * draft). The redirect replaces the history entry, so Back never returns to
 * a shell that renders nothing.
 */
export const useFlowGuard = (isDraftMissing: boolean) => {
  const navigate = useNavigate();

  const canBuyTicket = useFeatureFlag(FEATURE_FLAG.BUY_TICKET);

  useEffect(() => {
    if (isDraftMissing || !canBuyTicket) {
      navigate(HOME_PATH, { replace: true });
    }
  }, [canBuyTicket, isDraftMissing, navigate]);
};

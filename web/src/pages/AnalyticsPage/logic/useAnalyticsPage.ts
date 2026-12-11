import { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import { trackAnalyticsUserSelect } from '~/analytics';
import { STATUS } from '~/constants';
import {
  selectAnalyticsEventsStatus,
  selectAnalyticsUsersStatus,
} from '~/store/analytics';

import { loadAnalyticsUsers, loadUserHistory } from './tasks';

/**
 * The AnalyticsPage presenter: loads the identity list once on mount and owns
 * the selection run — selecting an entry records the analytics_user_select
 * catalog event and loads that identity's history through the viewer Tasks. The region statuses
 * live in the analytics Entity; the failure messages of the two runs stay
 * here, exactly as the AdminPage presenter keeps its fetch error. The panels
 * prepare their own rows from the Entity through their own presenters.
 */
export const useAnalyticsPage = () => {
  const usersStatus = useSelector(selectAnalyticsUsersStatus);
  const eventsStatus = useSelector(selectAnalyticsEventsStatus);

  const [usersErrorMessage, setUsersErrorMessage] = useState<string | null>(
    null,
  );
  const [historyErrorMessage, setHistoryErrorMessage] = useState<string | null>(
    null,
  );
  const hasFetched = useRef(false);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    void (async () => {
      const result = await loadAnalyticsUsers();

      if (result.status === STATUS.ERROR) {
        setUsersErrorMessage(result.message);
      }
    })();
  }, []);

  const onSelectUser = useCallback((userId: string) => {
    setHistoryErrorMessage(null);

    void (async () => {
      const result = await loadUserHistory(userId);

      if (result.status === STATUS.ERROR) {
        setHistoryErrorMessage(result.message);

        return;
      }

      trackAnalyticsUserSelect(userId);
    })();
  }, []);

  return {
    onSelectUser,
    isUsersLoading: usersStatus === STATUS.LOADING,
    isUsersError: usersStatus === STATUS.ERROR,
    usersErrorMessage,
    isHistoryLoading: eventsStatus === STATUS.LOADING,
    isHistoryError: eventsStatus === STATUS.ERROR,
    historyErrorMessage,
  };
};

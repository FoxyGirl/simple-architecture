import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import { STATUS } from '~/constants';

import { selectSessionEmail } from '~/store/session';

import { isFailed } from '~/utils/request-state/isFailed';
import { isReady } from '~/utils/request-state/isReady';

import { isAdminEmail } from '../utils/isAdminEmail';

import { fetchFeatureFlags } from './tasks/fetchFeatureFlags';

/**
 * The AdminPage presenter: loads the flags once, prepares the Entity's rows
 * (the mapping stays here, never in the View) and owns the loading and the
 * fetch error. The creation form and the delete confirmation are their own
 * components with their own presenters. The admin check compares the session
 * email with VITE_ADMIN_EMAIL (normalized) and gates the write controls; the
 * backend still enforces POST/DELETE.
 */
export const useAdminPage = () => {
  const sessionEmail = useSelector(selectSessionEmail);
  const isAdmin = isAdminEmail(sessionEmail);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const hasFetched = useRef(false);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    void (async () => {
      const result = await fetchFeatureFlags();

      if (result.status === STATUS.ERROR) {
        setErrorMessage(result.message);
      }

      setIsLoading(false);
    })();
  }, []);

  const isError = errorMessage !== null;

  return {
    isLoading,
    isReady: isReady({ isLoading, isError }),
    isFailed: isFailed({ isLoading, isError }),
    errorMessage,
    isAdmin,
  };
};

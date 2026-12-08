import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import { STATUS } from '~/constants';
import { notify } from '~/notification';
import { selectFeatureFlags } from '~/store/featureFlags';
import { selectSessionEmail } from '~/store/session';

import type { FeatureFlagRow } from '../types';
import { isAdminEmail } from '../utils';

import { fetchFeatureFlags, toggleFeatureFlag } from './tasks';
import { useDeleteConfirmation } from './useDeleteConfirmation';

/**
 * The AdminPage presenter: loads the flags once, prepares the Entity's rows
 * (the mapping stays here, never in the View) and owns the loading, the
 * fetch error and the delete confirmation. The creation form is its own
 * component with its own presenter. The admin check compares the session
 * email with VITE_ADMIN_EMAIL (normalized) and gates the write controls; the
 * backend still enforces POST/DELETE.
 */
export const useAdminPage = () => {
  const flags = useSelector(selectFeatureFlags);
  const sessionEmail = useSelector(selectSessionEmail);
  const isAdmin = isAdminEmail(sessionEmail);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const hasFetched = useRef(false);

  const { flagToDelete, onRequestDelete, onCancelDelete, onConfirmDelete } =
    useDeleteConfirmation({ isAdmin });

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

  const rows: FeatureFlagRow[] = useMemo(
    () => Object.entries(flags ?? {}).map(([name, value]) => ({ name, value })),
    [flags],
  );

  const onToggleFlag = useCallback(async (name: string, value: boolean) => {
    const result = await toggleFeatureFlag(name, value);

    if (result.status === STATUS.ERROR) {
      notify.error(result.message);
    }
  }, []);

  return {
    flags: rows,
    isLoading,
    isError: errorMessage !== null,
    errorMessage,
    isAdmin,
    flagToDelete,
    onToggleFlag,
    onRequestDelete,
    onCancelDelete,
    onConfirmDelete,
  };
};

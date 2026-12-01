import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import { STATUS } from '~/constants';
import { notify } from '~/notification';
import { selectFeatureFlags } from '~/store/featureFlags';

import type { FeatureFlagRow } from '../types';

import { fetchFeatureFlags, toggleFeatureFlag } from './tasks';

/**
 * The AdminPage presenter: it loads the flag list once on mount, prepares the
 * Entity's flag object as rows (`Object.entries` mapping stays here, never in
 * the View) and owns the page-level loading and fetch-error state. Toggling
 * runs the PATCH Task; a rejected write is surfaced as a toast while the
 * checkbox keeps the server-side value, because the Entity was not updated.
 */
export const useAdminPage = () => {
  const flags = useSelector(selectFeatureFlags);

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

  const rows: FeatureFlagRow[] = Object.entries(flags ?? {}).map(
    ([name, value]) => ({ name, value }),
  );

  const onToggleFlag = async (name: string, value: boolean) => {
    const result = await toggleFeatureFlag(name, value);

    if (result.status === STATUS.ERROR) {
      notify.error(result.message);
    }
  };

  return {
    flags: rows,
    flagCount: rows.length,
    isLoading,
    isError: errorMessage !== null,
    errorMessage,
    onToggleFlag,
  };
};

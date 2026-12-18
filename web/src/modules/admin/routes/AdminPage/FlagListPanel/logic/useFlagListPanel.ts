import { useState, useMemo, useCallback } from 'react';
import { useSelector } from 'react-redux';

import { trackFlagToggle } from '~/libs/analytics';

import { selectFeatureFlags } from '~/store/featureFlags';
import { selectSessionEmail } from '~/store/session';

import { toggleFeatureFlag } from './tasks/toggleFeatureFlag';

import type { FeatureFlagRow } from '../../types';
import { isAdminEmail } from '../../utils/isAdminEmail';

import { STATUS } from '~/constants';

import { notify } from '~/features/notification';

/**
 * The FlagListPanel presenter: owns the delete-confirmation selection for the
 * rows it renders. Requesting names the flag, cancelling closes without a
 * request, and only the admin may open the confirmation. The dialog's own
 * Presenter owns the confirmed delete.
 */
export const useFlagListPanel = () => {
  const flags = useSelector(selectFeatureFlags);
  const sessionEmail = useSelector(selectSessionEmail);
  const isAdmin = isAdminEmail(sessionEmail);

  const [flagToDelete, setFlagToDelete] = useState<string | null>(null);

  const rows: FeatureFlagRow[] = useMemo(
    () => Object.entries(flags ?? {}).map(([name, value]) => ({ name, value })),
    [flags],
  );

  const onRequestDelete = (name: string) => {
    if (!isAdmin) return;

    setFlagToDelete(name);
  };

  const onCancelDelete = () => {
    setFlagToDelete(null);
  };

  const onToggleFlag = useCallback(async (name: string, value: boolean) => {
    const result = await toggleFeatureFlag(name, value);

    if (result.status === STATUS.ERROR) {
      notify.error(result.message);
      return;
    }

    trackFlagToggle(name);
  }, []);

  return {
    flags: rows,
    flagToDelete,
    isAdmin,
    onRequestDelete,
    onCancelDelete,
    onToggleFlag,
  };
};

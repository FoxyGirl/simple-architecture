import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useSelector } from 'react-redux';

import { STATUS } from '~/constants';
import { notify } from '~/notification';
import { selectFeatureFlags } from '~/store/featureFlags';
import { selectSessionEmail } from '~/store/session';

import type { FeatureFlagRow } from '../types';
import { isAdminEmail } from '../utils';

import {
  createFeatureFlag,
  deleteFeatureFlag,
  fetchFeatureFlags,
  toggleFeatureFlag,
} from './tasks';

/**
 * The AdminPage presenter: loads the flags once, prepares the Entity's rows
 * (the mapping stays here, never in the View) and owns the loading and
 * fetch-error state. The admin check compares the session email with
 * VITE_ADMIN_EMAIL (normalized) and only gates the write controls; the
 * backend still enforces POST/DELETE. Rejected writes surface as toasts.
 */
export const useAdminPage = () => {
  const flags = useSelector(selectFeatureFlags);
  const sessionEmail = useSelector(selectSessionEmail);
  const isAdmin = isAdminEmail(sessionEmail);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [newFlagName, setNewFlagName] = useState('');
  const [newFlagValue, setNewFlagValue] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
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

  const onDeleteFlag = async (name: string) => {
    const result = await deleteFeatureFlag(name);

    if (result.status === STATUS.ERROR) {
      notify.error(result.message);
    }
  };

  const onNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    setNewFlagName(event.target.value);
  };

  const onInitialValueChange = (value: boolean) => {
    setNewFlagValue(value);
  };

  const onCreateFlag = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const name = newFlagName.trim();

    if (name === '' || isSubmitting) return;

    setIsSubmitting(true);
    const result = await createFeatureFlag(name, newFlagValue);
    setIsSubmitting(false);

    if (result.status === STATUS.ERROR) {
      notify.error(result.message);
      return;
    }

    setNewFlagName('');
    setNewFlagValue(false);
  };

  return {
    flags: rows,
    flagCount: rows.length,
    isLoading,
    isError: errorMessage !== null,
    errorMessage,
    isAdmin,
    adminEmail: sessionEmail ?? '',
    newFlagName,
    newFlagValue,
    isSubmitting,
    canSubmit: newFlagName.trim() !== '' && !isSubmitting,
    onToggleFlag,
    onDeleteFlag,
    onNameChange,
    onInitialValueChange,
    onCreateFlag,
  };
};

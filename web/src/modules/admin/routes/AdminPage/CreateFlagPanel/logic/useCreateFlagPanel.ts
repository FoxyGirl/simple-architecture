import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';

import { trackFlagCreate } from '~/libs/analytics';

import { createFeatureFlag } from './tasks/createFeatureFlag';

import { getCanSubmit } from './utils/getCanSubmit';

import { STATUS } from '~/constants';

import { notify } from '~/features/notification';

/**
 * The CreateFlagPanel presenter: owns the draft, the validation and the
 * submission of the admin creation form. A success resets the form; a
 * rejected write surfaces the backend message as a toast — the Task itself
 * never translates its outcome.
 */
export const useCreateFlagPanel = () => {
  const [name, setName] = useState('');
  const [value, setValue] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit = getCanSubmit({ name, isSubmitting });

  const onNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value);
  };

  const onValueChange = (nextValue: boolean) => {
    setValue(nextValue);
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!canSubmit) return;

    const trimmedName = name.trim();

    setIsSubmitting(true);
    const result = await createFeatureFlag(trimmedName, value);
    setIsSubmitting(false);

    if (result.status === STATUS.ERROR) {
      notify.error(result.message);
      return;
    }

    trackFlagCreate(trimmedName);
    setName('');
    setValue(false);
  };

  return {
    name,
    value,
    isSubmitting,
    canSubmit,
    onNameChange,
    onValueChange,
    onSubmit,
  };
};

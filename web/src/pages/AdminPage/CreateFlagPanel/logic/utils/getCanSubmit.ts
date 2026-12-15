import type { CanSubmitParams } from './types';

/**
 * Whether the creation form can submit: the draft name is not blank and no
 * write is already in flight. The View disables the button with it and
 * `onSubmit` guards with the same value.
 */
export const getCanSubmit = ({
  name,
  isSubmitting,
}: CanSubmitParams): boolean => name.trim() !== '' && !isSubmitting;

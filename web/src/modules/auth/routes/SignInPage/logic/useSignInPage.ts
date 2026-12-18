import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { trackSignIn, trackSignInError } from '~/libs/analytics';

import { signIn } from './tasks/signIn';

import { resolveSignInReturnPath } from '~/utils/resolveSignInReturnPath';
import { isEmail } from './utils/isEmail';

import { STATUS } from '~/constants';

/**
 * The Sign In page presenter: it owns the email draft, the submitting flag
 * and the inline error, validating the address locally before invoking the
 * sign-in Task so an invalid submit sends no request. A success returns to
 * the route the guard redirected the visitor from — or the bare Home when
 * the page was opened directly; a rejected login keeps the page with the
 * backend message. The email field receives focus on mount, following the
 * `useSearchDraft` ref precedent.
 */
export const useSignInPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const onEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value);
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmed = email.trim();

    if (!isEmail(trimmed)) {
      setErrorMessage('Enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    const result = await signIn(trimmed);

    setIsSubmitting(false);

    if (result.status === STATUS.SUCCESS) {
      trackSignIn(trimmed);
      navigate(resolveSignInReturnPath(location.state), { replace: true });
      return;
    }

    // The failure event carries the backend message only — never the
    // password input, and the email appears solely in the success event.
    trackSignInError(result.message);
    setErrorMessage(result.message);
  };

  return {
    email,
    isSubmitting,
    errorMessage,
    inputRef,
    onEmailChange,
    onSubmit,
  };
};

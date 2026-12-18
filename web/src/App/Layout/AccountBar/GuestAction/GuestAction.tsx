import { ArrowLeft, LogIn } from 'lucide-react';

import { useGuestAction } from './logic/useGuestAction';
import { Button } from '~/ui-kit/Button';

export const GuestAction = () => {
  const { isSignInPage, goToHome, goToSignIn } = useGuestAction();

  if (isSignInPage) {
    return (
      <Button
        type="button"
        label="Back to Home"
        icon={<ArrowLeft size={13} />}
        onClick={goToHome}
      />
    );
  }

  return (
    <Button
      type="button"
      label="Sign in"
      icon={<LogIn size={13} />}
      onClick={goToSignIn}
    />
  );
};

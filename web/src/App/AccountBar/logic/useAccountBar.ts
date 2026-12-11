import { useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';

import { LOGIN_PATH, STATUS } from '~/constants';
import { trackSignOut } from '~/analytics';
import { notify } from '~/notification';
import { selectSessionEmail } from '~/store/session';
import { isAnalyticsViewerEmail } from '~/utils';

import type { AccountBarAccount } from '../types';

import { logout } from './tasks/logout';

/**
 * The account-bar presenter: it reads the signed-in email from the session
 * Entity and the current route, then prepares the account the View renders.
 * The Sign in action navigates to the dedicated Sign In page; on that page a
 * guest gets a Back to Home action that returns to the bare Home. Logout
 * runs the logout Task and reports a failure as a toast — the Task itself
 * never translates its outcome.
 */
export const useAccountBar = () => {
  const email = useSelector(selectSessionEmail);
  const location = useLocation();
  const navigate = useNavigate();

  const isSignInPage = location.pathname === LOGIN_PATH;

  const goToSignIn = () => {
    navigate(LOGIN_PATH);
  };

  const goToHome = () => {
    navigate('/');
  };

  const onLogout = async () => {
    const result = await logout();

    if (result.status === STATUS.ERROR) {
      notify.error(result.message);
      return;
    }

    // Tracked after the success: the session is already cleared, so the
    // event carries the visitor attribution (stamped at track time).
    trackSignOut();
  };

  const account: AccountBarAccount =
    email === null ? { kind: 'guest' } : { kind: 'user', email };

  return {
    account,
    isSignInPage,
    isAnalyticsViewer: isAnalyticsViewerEmail(email),
    goToSignIn,
    goToHome,
    onLogout,
  };
};

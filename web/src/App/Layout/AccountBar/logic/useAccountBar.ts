import { useSelector } from 'react-redux';

import { trackSignOut } from '~/libs/analytics';

import { selectSessionEmail } from '~/store/session';

import { logout } from './tasks/logout';

import { isAnalyticsViewerEmail } from '~/utils/isAnalyticsViewerEmail';
import type { AccountBarAccount } from '../types';

import { STATUS } from '~/constants';

import { notify } from '~/features/notification';

/**
 * The account-bar presenter: it reads the signed-in email from the session
 * Entity and prepares the account the View renders, plus the flag for the
 * analytics link. Logout runs the logout Task and reports a failure as a
 * toast — the Task itself never translates its outcome. The guest side
 * (Sign in / Back to Home) is owned by the GuestAction presenter.
 */
export const useAccountBar = () => {
  const email = useSelector(selectSessionEmail);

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

  const isAnalyticsViewer = isAnalyticsViewerEmail(email);

  return {
    account,
    isAnalyticsViewer,
    onLogout,
  };
};

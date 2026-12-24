import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';

import { selectIsAuthenticated, selectSessionEmail } from '~/store/session';

import { restoreSession } from './tasks/restoreSession';

import { isAnalyticsViewerEmail } from '~/utils/isAnalyticsViewerEmail';
import {
  resolveSignInReturnPath,
  type SignInRedirectState,
} from '~/utils/resolveSignInReturnPath';

import {
  ADMIN_PATH,
  ANALYTICS_PATH,
  ANALYTICS_TICKETS_PATH,
} from '~/constants';

import { usePageViewTracking } from './usePageViewTracking';

const redirectState = (from: string): SignInRedirectState => ({ from });

const adminRedirectState = redirectState(ADMIN_PATH);
const analyticsRedirectState = redirectState(ANALYTICS_PATH);
const analyticsTicketsRedirectState = redirectState(ANALYTICS_TICKETS_PATH);

/**
 * The Routes presenter: it restores the session once on boot, exposes the
 * prepared flags the routes guard on and resolves the path a signed-in
 * visitor leaves the Sign In route for — the guarded route stored in the
 * location state, or the bare Home. It also prepares the sign-in redirect
 * states the guards hand to the Sign In route: the fixed Admin, Analytics and
 * Tickets Analytics return targets, and the exact purchase step path the
 * visitor is leaving.
 * The restore's in-flight status is local operation state, never Entity
 * data; `isSessionReady` tells the routes when the answer has landed,
 * `isAuthenticated` is the prepared session flag. Signing in or out keeps
 * the same prepared flags — the session Entity is the single source. The
 * StrictMode double-mount restores only once.
 */
export const useRoutes = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const sessionEmail = useSelector(selectSessionEmail);
  const location = useLocation();
  const [isSessionReady, setIsSessionReady] = useState(false);
  const hasRestored = useRef(false);

  usePageViewTracking();

  const signInReturnPath = resolveSignInReturnPath(location.state);
  const isAnalyticsViewer = isAnalyticsViewerEmail(sessionEmail);
  const buyTicketRedirectState = redirectState(location.pathname);

  useEffect(() => {
    if (hasRestored.current) return;
    hasRestored.current = true;

    void restoreSession().then(() => setIsSessionReady(true));
  }, []);

  return {
    isSessionReady,
    isAuthenticated,
    isAnalyticsViewer,
    signInReturnPath,
    adminRedirectState,
    analyticsRedirectState,
    analyticsTicketsRedirectState,
    buyTicketRedirectState,
  };
};

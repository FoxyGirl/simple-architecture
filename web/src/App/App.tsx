import { Navigate, Route, Routes } from 'react-router-dom';

import {
  ADMIN_PATH,
  ANALYTICS_PATH,
  FAVORITES_PATH,
  HOME_PATH,
  LOGIN_PATH,
} from '~/constants';
import { firstMatching } from '~/utils/firstMatching';
import type { SignInRedirectState } from '~/utils/resolveSignInReturnPath';

import { AdminPage } from '../pages/AdminPage';
import { AnalyticsPage } from '../pages/AnalyticsPage';
import { FavoritesPage } from '../pages/FavoritesPage';
import { HomePage } from '../pages/HomePage';
import { SignInPage } from '../pages/SignInPage';
import { AccountBar } from './AccountBar';
import { useApp } from './logic/useApp';
import { ServerMessageListener } from './ServerMessageListener';
import { Toaster } from './Toaster';

import styles from './App.module.css';

const adminRedirectState = {
  from: ADMIN_PATH,
} satisfies SignInRedirectState;

const analyticsRedirectState = {
  from: ANALYTICS_PATH,
} satisfies SignInRedirectState;

export const App = () => {
  const {
    isSessionReady,
    isAuthenticated,
    isAnalyticsViewer,
    signInReturnPath,
  } = useApp();

  return (
    <div className={styles.app}>
      <AccountBar />

      <main className={styles.content}>
        <Routes>
          <Route path={HOME_PATH} element={<HomePage />} />
          <Route
            path={LOGIN_PATH}
            element={firstMatching([
              [
                isAuthenticated,
                () => <Navigate to={signInReturnPath} replace />,
              ],
              [isSessionReady, () => <SignInPage />],
            ])}
          />
          <Route
            path={FAVORITES_PATH}
            element={firstMatching([
              [isAuthenticated, () => <FavoritesPage />],
              [isSessionReady, () => <Navigate to={HOME_PATH} replace />],
            ])}
          />
          <Route
            path={ADMIN_PATH}
            element={firstMatching([
              [isAuthenticated, () => <AdminPage />],
              [
                isSessionReady,
                () => (
                  <Navigate
                    to={LOGIN_PATH}
                    state={adminRedirectState}
                    replace
                  />
                ),
              ],
            ])}
          />
          <Route
            path={ANALYTICS_PATH}
            element={firstMatching([
              [isAuthenticated && isAnalyticsViewer, () => <AnalyticsPage />],
              [isAuthenticated, () => <Navigate to={HOME_PATH} replace />],
              [
                isSessionReady,
                () => (
                  <Navigate
                    to={LOGIN_PATH}
                    state={analyticsRedirectState}
                    replace
                  />
                ),
              ],
            ])}
          />
        </Routes>
      </main>

      <Toaster />
      <ServerMessageListener />
    </div>
  );
};

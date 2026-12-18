import { Navigate, Route, Routes as RoutesWrapper } from 'react-router-dom';

import { firstMatching } from '~/utils/firstMatching';
import type { SignInRedirectState } from '~/utils/resolveSignInReturnPath';

import {
  ADMIN_PATH,
  ANALYTICS_PATH,
  ANALYTICS_TICKETS_PATH,
  BUY_TICKET_PATH,
  BUY_TICKET_STEP,
  FAVORITES_PATH,
  HOME_PATH,
  LOGIN_PATH,
  TICKETS_PATH,
} from '~/constants';

import { AdminPage } from '~/modules/admin/routes/AdminPage';
import { AnalyticsPage } from '~/modules/admin/routes/AnalyticsPage';
import { AnalyticsTicketsPage } from '~/modules/admin/routes/AnalyticsTicketsPage';
import { SignInPage } from '~/modules/auth/routes/SignInPage';
import { FavoritesPage } from '~/modules/shows/routes/FavoritesPage';
import { HomePage } from '~/modules/shows/routes/HomePage';
import { BuyTicketPage } from '~/modules/tickets/flows/buyTickets/routes/BuyTicketPage';
import { HallStep } from '~/modules/tickets/flows/buyTickets/routes/HallStep';
import { SeatStep } from '~/modules/tickets/flows/buyTickets/routes/SeatStep';
import { ShowtimeStep } from '~/modules/tickets/flows/buyTickets/routes/ShowtimeStep';
import { SummaryStep } from '~/modules/tickets/flows/buyTickets/routes/SummaryStep';
import { MyTicketsPage } from '~/modules/tickets/routes/MyTicketsPage';
import { useRoutes } from './logic/useRoutes';

const signInRedirect = (state: SignInRedirectState) => (
  <Navigate to={LOGIN_PATH} state={state} replace />
);

export const Routes = () => {
  const {
    isSessionReady,
    isAuthenticated,
    isAnalyticsViewer,
    signInReturnPath,
    adminRedirectState,
    analyticsRedirectState,
    analyticsTicketsRedirectState,
    buyTicketRedirectState,
  } = useRoutes();

  return (
    <RoutesWrapper>
      <Route path={HOME_PATH} element={<HomePage />} />
      <Route
        path={LOGIN_PATH}
        element={firstMatching([
          [isAuthenticated, () => <Navigate to={signInReturnPath} replace />],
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
        path={TICKETS_PATH}
        element={firstMatching([
          [isAuthenticated, () => <MyTicketsPage />],
          [isSessionReady, () => <Navigate to={HOME_PATH} replace />],
        ])}
      />
      <Route
        path={`${BUY_TICKET_PATH}/:showId`}
        element={firstMatching([
          [isAuthenticated, () => <BuyTicketPage />],
          [isSessionReady, () => signInRedirect(buyTicketRedirectState)],
        ])}
      >
        <Route index element={<Navigate to={BUY_TICKET_STEP.HALL} replace />} />
        <Route path={BUY_TICKET_STEP.HALL} element={<HallStep />} />
        <Route path={BUY_TICKET_STEP.SHOWTIME} element={<ShowtimeStep />} />
        <Route path={BUY_TICKET_STEP.SEAT} element={<SeatStep />} />
        <Route path={BUY_TICKET_STEP.SUMMARY} element={<SummaryStep />} />
      </Route>
      <Route
        path={ADMIN_PATH}
        element={firstMatching([
          [isAuthenticated, () => <AdminPage />],
          [isSessionReady, () => signInRedirect(adminRedirectState)],
        ])}
      />
      <Route
        path={ANALYTICS_PATH}
        element={firstMatching([
          [isAuthenticated && isAnalyticsViewer, () => <AnalyticsPage />],
          [isAuthenticated, () => <Navigate to={HOME_PATH} replace />],
          [isSessionReady, () => signInRedirect(analyticsRedirectState)],
        ])}
      />
      <Route
        path={ANALYTICS_TICKETS_PATH}
        element={firstMatching([
          [
            isAuthenticated && isAnalyticsViewer,
            () => <AnalyticsTicketsPage />,
          ],
          [isAuthenticated, () => <Navigate to={HOME_PATH} replace />],
          [isSessionReady, () => signInRedirect(analyticsTicketsRedirectState)],
        ])}
      />
    </RoutesWrapper>
  );
};

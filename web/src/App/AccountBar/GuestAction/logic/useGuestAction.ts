import { useLocation, useNavigate } from 'react-router-dom';

import { LOGIN_PATH } from '~/constants';

export const useGuestAction = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const isSignInPage = location.pathname === LOGIN_PATH;

  const goToSignIn = () => {
    navigate(LOGIN_PATH);
  };

  const goToHome = () => {
    navigate('/');
  };

  return {
    isSignInPage,
    goToHome,
    goToSignIn,
  };
};

import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';

import { HOME_PATH } from '~/constants';
import {
  selectPurchaseHall,
  selectPurchaseShow,
  selectPurchaseShowtime,
} from '~/store/ticketPurchase';

import { getWizardStepMeta } from './utils/getWizardStepMeta';
import { resolveWizardStep } from './utils/resolveWizardStep';

/**
 * The wizard shell presenter: guards the draft show (a directly opened or
 * reloaded wizard has no draft and returns home), resolves the mounted step
 * from the route and prepares the header meta. The purchase draft itself
 * lives in the store, so the shell survives the navigation between the step
 * routes.
 */
export const useBuyTicketPage = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const show = useSelector(selectPurchaseShow);
  const hall = useSelector(selectPurchaseHall);
  const showtime = useSelector(selectPurchaseShowtime);

  const isDraftMissing = show === null;

  useEffect(() => {
    if (isDraftMissing) {
      navigate(HOME_PATH, { replace: true });
    }
  }, [isDraftMissing, navigate]);

  const step = resolveWizardStep(pathname);
  const { overline, title, subhead } = getWizardStepMeta({
    step,
    show,
    hall,
    showtime,
  });

  return { isDraftMissing, step, overline, title, subhead };
};

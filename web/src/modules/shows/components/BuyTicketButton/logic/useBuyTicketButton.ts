import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import { trackTicketFlowStart } from '~/libs/analytics';

import { selectIsAuthenticated } from '~/store/session';

import { startTicketPurchase } from './tasks/startTicketPurchase';

import type { Show } from '~/types/show';
import { getBuyTicketStepPath } from '~/utils/buy-ticket-state/getBuyTicketStepPath';
import type { SignInRedirectState } from '~/utils/resolveSignInReturnPath';

import { BUY_TICKET_STEP, LOGIN_PATH } from '~/constants';

type UseBuyTicketButtonParams = {
  show: Show;
};

/**
 * The Buy Ticket action of the button. It starts the purchase draft in the
 * store — the wizard's only source of truth — and routes a signed-in visitor
 * straight to the hall step; a signed-out visitor goes to the sign-in page
 * with the wizard path stored in the location state, so the existing sign-in
 * return path lands them back on the flow. The draft is started before the
 * redirect, which is why a successful sign-in can resume the same purchase.
 * The flow start is tracked either way; the flag marks the sign-in detour.
 */
export const useBuyTicketButton = ({ show }: UseBuyTicketButtonParams) => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const navigate = useNavigate();

  const onBuyTicket = useCallback(() => {
    startTicketPurchase(show);
    trackTicketFlowStart(show, !isAuthenticated);

    const hallPath = getBuyTicketStepPath(show.id, BUY_TICKET_STEP.HALL);

    if (isAuthenticated) {
      navigate(hallPath);
      return;
    }

    const state: SignInRedirectState = { from: hallPath };

    navigate(LOGIN_PATH, { state });
  }, [show, isAuthenticated, navigate]);

  return { onBuyTicket };
};

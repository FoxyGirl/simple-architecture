type GetIsFlowBlockedParams = {
  isDraftMissing: boolean;
  canBuyTicket: boolean;
};

/**
 * Whether the flow shell must be left: the purchase flag is off, or a
 * directly opened or reloaded flow has no draft show — either way the guard
 * sends the visitor home instead of rendering an empty shell.
 */
export const getIsFlowBlocked = ({
  isDraftMissing,
  canBuyTicket,
}: GetIsFlowBlockedParams): boolean => isDraftMissing || !canBuyTicket;

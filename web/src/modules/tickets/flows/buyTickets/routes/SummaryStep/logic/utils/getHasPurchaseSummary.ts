/** The four draft selections the summary step renders. */
export type PurchaseSummaryState = {
  hasShow: boolean;
  hasHall: boolean;
  hasShowtime: boolean;
  hasSeats: boolean;
};

/** Whether the draft carries every selection the summary and its confirm
 * need; a missing one hands the step back to the guard redirect. */
export const getHasPurchaseSummary = ({
  hasShow,
  hasHall,
  hasShowtime,
  hasSeats,
}: PurchaseSummaryState): boolean =>
  hasShow && hasHall && hasShowtime && hasSeats;

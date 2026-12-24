type GetIsStepDisabledParams = {
  stepIndex: number;
  hasHall: boolean;
  hasShowtime: boolean;
  hasSeat: boolean;
};

/**
 * Whether a step rail item is locked: the same completion rules that gate
 * the shell's Next button (a hall, then a showtime, then a seat) applied to
 * the rail, so every step after the first incomplete one stays unreachable
 * and the flow cannot be skipped ahead. The summary step itself completes
 * nothing, so it never locks the steps after it.
 */
export const getIsStepDisabled = ({
  stepIndex,
  hasHall,
  hasShowtime,
  hasSeat,
}: GetIsStepDisabledParams): boolean => {
  const completedSteps = [hasHall, hasShowtime, hasSeat, true];
  const firstIncompleteIndex = completedSteps.findIndex(
    (isComplete) => !isComplete,
  );

  return firstIncompleteIndex !== -1 && stepIndex > firstIncompleteIndex;
};

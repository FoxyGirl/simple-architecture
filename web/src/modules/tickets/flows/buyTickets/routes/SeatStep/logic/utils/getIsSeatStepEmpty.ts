type SeatStepEmptyParams = {
  hasHall: boolean;
  hasShowtime: boolean;
};

/** Whether the seat step is missing a prerequisite selection: without a hall
 * or a showtime it shows an empty state instead of the map. */
export const getIsSeatStepEmpty = ({
  hasHall,
  hasShowtime,
}: SeatStepEmptyParams): boolean => !hasHall || !hasShowtime;

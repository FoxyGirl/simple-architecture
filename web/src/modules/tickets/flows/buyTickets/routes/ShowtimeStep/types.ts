/** One showtime chip prepared for the step's list: the label split into its
 * time and day halves plus the stored-selection flag. */
export type ShowtimeChipModel = {
  id: string;
  timeLabel: string;
  dayLabel: string;
  isSelected: boolean;
};

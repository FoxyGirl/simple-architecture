/**
 * Splits the catalog's display label ("Sat, Dec 19 · 15:00") into the day
 * and time halves the chip shows; a label without the separator stays whole
 * in both fields so no text is ever lost.
 */
export const splitShowtimeLabel = (
  label: string,
): { dayLabel: string; timeLabel: string } => {
  const [dayLabel, timeLabel] = label.split(' · ');

  return {
    dayLabel: dayLabel ?? label,
    timeLabel: timeLabel ?? label,
  };
};

const DAY_MS = 86_400_000;

const startOfDay = (date: Date): number =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/**
 * The day-separator label of one event timestamp: `Today` and `Yesterday`
 * for the two latest calendar days, the plain short date otherwise — the
 * labels the canvas screen shows above each group.
 */
export const formatDayLabel = (timestamp: number): string => {
  const date = new Date(timestamp);
  const days = Math.round((startOfDay(new Date()) - startOfDay(date)) / DAY_MS);
  const datePart = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  if (days === 0) return `Today · ${datePart}`;
  if (days === 1) return `Yesterday · ${datePart}`;

  return datePart;
};

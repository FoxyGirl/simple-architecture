export const getHallMeta = (rows: number, seatsPerRow: number): string =>
  `${rows} rows · ${rows * seatsPerRow} seats`;

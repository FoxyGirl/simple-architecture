export const formatRating = (average?: number | null): string =>
  average === null || average === undefined ? 'NR' : average.toFixed(1);

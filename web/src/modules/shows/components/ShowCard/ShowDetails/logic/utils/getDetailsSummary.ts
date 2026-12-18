import type { DetailsSummaryParams } from './types';

const NO_SUMMARY = 'No summary available.';

/**
 * The summary paragraph the details dialog renders: the formatted text while
 * the dialog is open, the placeholder when the show has none. A closed dialog
 * keeps the formatted text untouched.
 */
export const getDetailsSummary = ({
  isDetailsOpen,
  summary,
}: DetailsSummaryParams): string =>
  isDetailsOpen && !summary ? NO_SUMMARY : summary;

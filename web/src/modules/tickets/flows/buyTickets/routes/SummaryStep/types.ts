/** One labelled row of the confirmation panel. */
export type SummaryRowModel = {
  id: string;
  label: string;
  value: string;
};

/** The show snapshot the summary card renders above the rows. */
export type SummaryShowModel = {
  showName: string;
  posterUrl: string | null;
  meta: string;
  genres: string;
};

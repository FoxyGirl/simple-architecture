type GetPageCountParams = {
  totalCount: number;
  perPage: number;
};

/**
 * The page count the pagination renders: the total divided by the page
 * size, rounded up and clamped to at least one page, so an empty list
 * still shows its first page.
 */
export const getPageCount = ({
  totalCount,
  perPage,
}: GetPageCountParams): number => Math.max(1, Math.ceil(totalCount / perPage));

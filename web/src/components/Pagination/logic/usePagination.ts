import { useCallback } from 'react';

type UsePaginationParams = {
  page: number;
  pageCount: number;
  onSelectPage: (page: number) => void;
};

export const usePagination = ({
  page,
  pageCount,
  onSelectPage,
}: UsePaginationParams) => {
  const goToPrev = useCallback(
    () => onSelectPage(Math.max(1, page - 1)),
    [onSelectPage, page],
  );
  const goToNext = useCallback(
    () => onSelectPage(Math.min(pageCount, page + 1)),
    [onSelectPage, page, pageCount],
  );

  return {
    pages: Array.from({ length: pageCount }, (_, index) => index + 1),
    isFirstPage: page === 1,
    isLastPage: page === pageCount,
    selectPage: onSelectPage,
    goToPrev,
    goToNext,
  };
};

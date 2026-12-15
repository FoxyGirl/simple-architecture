import { memo } from 'react';
import clsx from 'clsx';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { useIsDesktop } from '~/libs/breakpointManager';

import { usePagination } from './logic/usePagination';

import { ArrowButton } from './ArrowButton';

import styles from './Pagination.module.css';

type PaginationProps = {
  page: number;
  pageCount: number;
  onSelectPage: (page: number) => void;
};

export const Pagination = memo((props: PaginationProps) => {
  const { pages, isFirstPage, isLastPage, selectPage, goToPrev, goToNext } =
    usePagination(props);

  const isDesktop = useIsDesktop();

  const prevButton = (
    <ArrowButton
      label="Previous page"
      icon={ChevronLeft}
      disabled={isFirstPage}
      onClick={goToPrev}
    />
  );

  const nextButton = (
    <ArrowButton
      label="Next page"
      icon={ChevronRight}
      disabled={isLastPage}
      onClick={goToNext}
    />
  );

  const pageInfo = (
    <span className={styles.pageInfo}>
      Page {props.page} of {props.pageCount}
    </span>
  );

  return (
    <nav className={styles.pagination} aria-label="Pagination">
      {prevButton}

      {isDesktop ? (
        <>
          {pages.map((pageNumber) => (
            <button
              key={pageNumber}
              className={clsx(styles.pageButton, {
                [styles.pageButtonActive]: pageNumber === props.page,
              })}
              type="button"
              onClick={() => selectPage(pageNumber)}
              aria-current={pageNumber === props.page ? 'page' : undefined}
            >
              {pageNumber}
            </button>
          ))}

          {nextButton}
          {pageInfo}
        </>
      ) : (
        <>
          {pageInfo}
          {nextButton}
        </>
      )}
    </nav>
  );
});

Pagination.displayName = 'Pagination';

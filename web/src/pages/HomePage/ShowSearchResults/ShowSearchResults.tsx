import { Eraser, RotateCcw, SearchX, TriangleAlert } from 'lucide-react';

import type { SearchStatus } from '../constants';

import { useShowSearchResults } from './logic/useShowSearchResults';
import { ResultsFrame } from './ResultsFrame';
import { Skeleton } from './Skeleton';
import { StatusPanel } from './StatusPanel';

import styles from './ShowSearchResults.module.css';

type ShowSearchResultsProps = {
  status: SearchStatus;
  onRetry: () => void;
  onClear: () => void;
};

export const ShowSearchResults = ({
  status,
  onRetry,
  onClear,
}: ShowSearchResultsProps) => {
  const {
    hasDataFrame,
    isLoading,
    isError,
    errorMessage,
    isEmptyResponse,
    isIdle,
  } = useShowSearchResults({ status });

  if (isIdle) return null;

  return (
    <section
      className={styles.results}
      aria-live="polite"
      aria-busy={isLoading}
    >
      {isLoading && <Skeleton />}

      {isError && (
        <StatusPanel
          overline="STATE · ERROR"
          icon={TriangleAlert}
          variant="error"
          title="Something went wrong."
          body={
            errorMessage ??
            'We couldn’t reach the TVmaze API. Check your connection and give it another go.'
          }
          action={{
            icon: RotateCcw,
            label: 'Retry request',
            onClick: onRetry,
          }}
          actionAccent
        />
      )}

      {isEmptyResponse && (
        <StatusPanel
          overline="STATE · EMPTY"
          icon={SearchX}
          variant="empty"
          title="No shows found."
          body="Try another search. Check the spelling or explore a different title from the TVmaze catalogue."
          action={{ icon: Eraser, label: 'Clear search', onClick: onClear }}
        />
      )}

      {hasDataFrame && <ResultsFrame />}
    </section>
  );
};

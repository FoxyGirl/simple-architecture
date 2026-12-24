import { describe, expect, it } from 'vitest';

import { ALL_GENRES } from '~/constants';

import { buildResultsHeadLabels } from '../buildResultsHeadLabels';

describe('buildResultsHeadLabels', () => {
  it('builds the full and compact count labels', () => {
    const labels = buildResultsHeadLabels({
      totalCount: 1,
      genre: ALL_GENRES,
      queryEcho: 'batman',
    });

    expect(labels.countLabel).toBe('1 show found');
    expect(labels.compactCountLabel).toBe('1 show');
  });

  it('pluralizes the show word', () => {
    const labels = buildResultsHeadLabels({
      totalCount: 12,
      genre: ALL_GENRES,
      queryEcho: 'batman',
    });

    expect(labels.countLabel).toBe('12 shows found');
    expect(labels.compactCountLabel).toBe('12 shows');
  });

  it('echoes the query and hides the filter for all genres', () => {
    const labels = buildResultsHeadLabels({
      totalCount: 3,
      genre: ALL_GENRES,
      queryEcho: 'batman',
    });

    expect(labels.resultsEcho).toEqual({
      query: 'for “batman”',
      filter: null,
    });
  });

  it('echoes the applied genre filter', () => {
    const labels = buildResultsHeadLabels({
      totalCount: 3,
      genre: 'Drama',
      queryEcho: 'batman',
    });

    expect(labels.resultsEcho.filter).toBe('filtered by Drama');
  });
});

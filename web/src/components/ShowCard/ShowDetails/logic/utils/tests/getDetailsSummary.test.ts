import { describe, expect, it } from 'vitest';

import { getDetailsSummary } from '../getDetailsSummary';

const SUMMARY = 'A chemistry teacher turns to crime.';

describe('getDetailsSummary', () => {
  it('renders the formatted summary once the dialog is open', () => {
    expect(getDetailsSummary({ isDetailsOpen: true, summary: SUMMARY })).toBe(
      SUMMARY,
    );
  });

  it('renders the placeholder for a show without a summary', () => {
    expect(getDetailsSummary({ isDetailsOpen: true, summary: '' })).toBe(
      'No summary available.',
    );
  });

  it('keeps the formatted text untouched while the dialog is closed', () => {
    expect(getDetailsSummary({ isDetailsOpen: false, summary: SUMMARY })).toBe(
      SUMMARY,
    );
    expect(getDetailsSummary({ isDetailsOpen: false, summary: '' })).toBe('');
  });
});

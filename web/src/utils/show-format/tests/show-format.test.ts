import { describe, expect, it } from 'vitest';

import { formatCountry } from '../formatCountry';
import { formatSummary } from '../formatSummary';

describe('formatSummary', () => {
  it('renders the TVmaze HTML as plain text paragraphs', () => {
    expect(
      formatSummary('<p>First <b>bold</b> sentence.</p><p>Second.</p>'),
    ).toBe('First bold sentence.\n\nSecond.');
  });

  it('keeps a summary without paragraphs as a single block', () => {
    expect(formatSummary('Plain <i>text</i>.')).toBe('Plain text.');
  });

  it('returns an empty string for a missing summary', () => {
    expect(formatSummary(null)).toBe('');
  });
});

describe('formatCountry', () => {
  it('joins the country name and its code', () => {
    expect(formatCountry({ name: 'China', code: 'CN' })).toBe('China · CN');
  });

  it('falls back for a missing country', () => {
    expect(formatCountry(null)).toBe('—');
  });
});

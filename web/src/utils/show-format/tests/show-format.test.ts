import { describe, expect, it } from 'vitest';

import { formatCountry } from '../formatCountry';
import { formatGenres } from '../formatGenres';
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

describe('formatGenres', () => {
  it('joins the genres with the dot separator', () => {
    expect(formatGenres(['Drama', 'Science-Fiction'])).toBe(
      'Drama · Science-Fiction',
    );
  });

  it('renders a single genre as-is', () => {
    expect(formatGenres(['Comedy'])).toBe('Comedy');
  });

  it('renders an empty genre list as an empty string', () => {
    expect(formatGenres([])).toBe('');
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

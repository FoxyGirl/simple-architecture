import { act } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as analytics from '~/libs/analytics';

import {
  advance,
  DEBOUNCE_MS,
  renderDraft,
  typeQuery,
} from './searchDraftHelpers';

vi.mock('~/libs/analytics', async (importOriginal) =>
  (await import('~/test/analytics-mock')).analyticsSpiesFactory(importOriginal),
);

const trackSearchInput = vi.mocked(analytics.trackSearchInput);
const trackSearchSubmit = vi.mocked(analytics.trackSearchSubmit);

describe('useSearchDraft tracking', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    trackSearchInput.mockClear();
    trackSearchSubmit.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('records one search_input after the silence window, not per keystroke', async () => {
    const { result } = renderDraft();

    typeQuery(result.current.onQueryChange, 'o');
    typeQuery(result.current.onQueryChange, 'of');
    await advance(599);

    expect(trackSearchInput).not.toHaveBeenCalled();

    typeQuery(result.current.onQueryChange, 'off');
    await advance(600);

    expect(trackSearchInput).toHaveBeenCalledTimes(1);
    expect(trackSearchInput).toHaveBeenCalledWith('off');
  });

  it('records search_submit when the debounced search is applied', async () => {
    const { result, props } = renderDraft();

    typeQuery(result.current.onQueryChange, 'office');
    await advance(DEBOUNCE_MS);

    expect(props.applySearch).toHaveBeenCalledWith('office');
    expect(trackSearchSubmit).toHaveBeenCalledTimes(1);
    expect(trackSearchSubmit).toHaveBeenCalledWith('office');
  });

  it('an explicit clear cancels the pending input event', async () => {
    const { result, props } = renderDraft();

    typeQuery(result.current.onQueryChange, 'off');
    await advance(300);

    act(() => {
      result.current.clearQuery();
    });
    await advance(DEBOUNCE_MS);

    expect(props.applySearch).toHaveBeenCalledWith('');
    expect(trackSearchInput).not.toHaveBeenCalled();
    expect(trackSearchSubmit).not.toHaveBeenCalled();
  });

  it('erasing the field cancels the pending input event', async () => {
    const { result } = renderDraft();

    typeQuery(result.current.onQueryChange, 'off');
    typeQuery(result.current.onQueryChange, '');
    await advance(DEBOUNCE_MS);

    expect(trackSearchInput).not.toHaveBeenCalled();
    expect(trackSearchSubmit).not.toHaveBeenCalled();
  });

  it('a draft back at the applied search records no submit', async () => {
    const { result, props } = renderDraft({ search: 'office' });

    typeQuery(result.current.onQueryChange, 'office ');
    await advance(DEBOUNCE_MS);

    expect(props.applySearch).not.toHaveBeenCalled();
    expect(trackSearchSubmit).not.toHaveBeenCalled();
  });
});

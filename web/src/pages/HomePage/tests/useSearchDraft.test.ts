import { act } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  advance,
  DEBOUNCE_MS,
  renderDraft,
  typeQuery,
} from './searchDraftHelpers';

describe('useSearchDraft', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('reports the pending draft right away and fires one debounced apply once typing settles', async () => {
    const { result, props } = renderDraft();

    typeQuery(result.current.onQueryChange, 'off');
    expect(result.current.pendingDraft).toBe('off');
    await advance(DEBOUNCE_MS - 1);
    expect(props.applySearch).not.toHaveBeenCalled();

    typeQuery(result.current.onQueryChange, 'office');
    await advance(DEBOUNCE_MS);

    expect(props.applySearch).toHaveBeenCalledTimes(1);
    expect(props.applySearch).toHaveBeenCalledWith('office');
    expect(result.current.pendingDraft).toBe('office');
  });

  it('keeps the in-flight request while the draft changes and aborts on unmount', async () => {
    const { result, props, unmount } = renderDraft();

    typeQuery(result.current.onQueryChange, 'office');
    await advance(DEBOUNCE_MS);
    expect(props.abortSearch).not.toHaveBeenCalled();

    // The applied run stays the truth a restoration returns to; a committed
    // draft supersedes it through the Task, never through an abort here.
    typeQuery(result.current.onQueryChange, 'friends');
    expect(props.abortSearch).not.toHaveBeenCalled();

    await advance(DEBOUNCE_MS);
    expect(props.applySearch).toHaveBeenCalledTimes(2);
    expect(props.applySearch).toHaveBeenLastCalledWith('friends');

    unmount();
    expect(props.abortSearch).toHaveBeenCalledTimes(1);
  });

  it('keeps its handlers stable while its inputs do not change', () => {
    const { result, rerender, props } = renderDraft();
    const { onQueryChange, clearQuery } = result.current;

    rerender(props);

    expect(result.current.onQueryChange).toBe(onQueryChange);
    expect(result.current.clearQuery).toBe(clearQuery);
  });

  it('does not re-write a draft that equals the applied search', async () => {
    const { result, props } = renderDraft({ search: 'office' });

    typeQuery(result.current.onQueryChange, 'office ');
    expect(result.current.pendingDraft).toBeNull();
    await advance(DEBOUNCE_MS);

    expect(props.applySearch).not.toHaveBeenCalled();
  });

  it('clearing reports the empty draft and applies it right away', async () => {
    const { result, props } = renderDraft({ search: 'office' });

    await act(async () => {
      result.current.clearQuery();
    });

    expect(result.current.query).toBe('');
    expect(result.current.pendingDraft).toBe('');
    expect(props.abortSearch).toHaveBeenCalled();
    expect(props.applySearch).toHaveBeenCalledWith('');
  });
});

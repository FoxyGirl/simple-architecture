import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SEARCH_INPUT_DEBOUNCE_MS, createDebouncer } from '../debounce';

describe('search-input debounce', () => {
  beforeEach(() => vi.useFakeTimers());

  afterEach(() => vi.useRealTimers());

  it('defaults to the ~600 ms silence window of the PRD', () => {
    expect(SEARCH_INPUT_DEBOUNCE_MS).toBe(600);
  });

  it('invokes once after the silence window with the latest args', () => {
    const invoke = vi.fn();
    const debouncer = createDebouncer(invoke);

    debouncer.schedule('b');
    debouncer.schedule('br');
    debouncer.schedule('breaking');

    expect(invoke).not.toHaveBeenCalled();

    vi.advanceTimersByTime(SEARCH_INPUT_DEBOUNCE_MS - 1);

    expect(invoke).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);

    expect(invoke).toHaveBeenCalledTimes(1);
    expect(invoke).toHaveBeenCalledWith('breaking');
  });

  it('a cancel within the window drops the pending invocation', () => {
    const invoke = vi.fn();
    const debouncer = createDebouncer(invoke);

    debouncer.schedule('breaking');
    debouncer.cancel();
    vi.advanceTimersByTime(5000);

    expect(invoke).not.toHaveBeenCalled();
  });

  it('schedules a fresh window after firing', () => {
    const invoke = vi.fn();
    const debouncer = createDebouncer(invoke, 200);

    debouncer.schedule('a');
    vi.advanceTimersByTime(200);
    debouncer.schedule('b');
    vi.advanceTimersByTime(199);

    expect(invoke).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1);

    expect(invoke.mock.calls).toEqual([['a'], ['b']]);
  });
});

import { cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { KEYS, renderKeyboard } from './keyboardHarness';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('useKeyboard', () => {
  it('fires only the most recently registered callback for a key', () => {
    const first = vi.fn();
    const second = vi.fn();

    const firstHook = renderKeyboard({ key: KEYS.ESCAPE, callback: first });
    const secondHook = renderKeyboard({ key: KEYS.ESCAPE, callback: second });

    secondHook.press(KEYS.ESCAPE);

    expect(second).toHaveBeenCalledOnce();
    expect(first).not.toHaveBeenCalled();

    secondHook.unmount();
    firstHook.press(KEYS.ESCAPE);

    expect(first).toHaveBeenCalledOnce();
  });

  it('does not fire while disabled and resumes when enabled', () => {
    const callback = vi.fn();
    const keyboard = renderKeyboard({
      key: KEYS.ESCAPE,
      callback,
      disabled: true,
    });

    keyboard.press(KEYS.ESCAPE);
    expect(callback).not.toHaveBeenCalled();

    keyboard.update({ disabled: false });
    keyboard.press(KEYS.ESCAPE);
    expect(callback).toHaveBeenCalledOnce();

    keyboard.update({ disabled: true });
    keyboard.press(KEYS.ESCAPE);
    expect(callback).toHaveBeenCalledOnce();
  });

  it('calls the latest callback after a rerender without resubscribing', () => {
    const stale = vi.fn();
    const fresh = vi.fn();
    const keyboard = renderKeyboard({ key: KEYS.ESCAPE, callback: stale });
    const addListener = vi.spyOn(window, 'addEventListener');

    keyboard.update({ callback: fresh });
    keyboard.press(KEYS.ESCAPE);

    expect(fresh).toHaveBeenCalledOnce();
    expect(stale).not.toHaveBeenCalled();
    expect(
      addListener.mock.calls.filter(([type]) => type === 'keydown'),
    ).toHaveLength(0);
  });

  it('resubscribes when the key changes', () => {
    const callback = vi.fn();
    const keyboard = renderKeyboard({ key: KEYS.ESCAPE, callback });

    keyboard.update({ key: KEYS.ENTER });

    keyboard.press(KEYS.ESCAPE);
    expect(callback).not.toHaveBeenCalled();

    keyboard.press(KEYS.ENTER);
    expect(callback).toHaveBeenCalledOnce();
  });

  it('stops listening after unmount', () => {
    const callback = vi.fn();
    const keyboard = renderKeyboard({ key: KEYS.ESCAPE, callback });
    const removeListener = vi.spyOn(window, 'removeEventListener');

    keyboard.unmount();
    keyboard.press(KEYS.ESCAPE);

    expect(callback).not.toHaveBeenCalled();
    expect(
      removeListener.mock.calls.filter(([type]) => type === 'keydown'),
    ).toHaveLength(1);
  });

  it('adds one window keydown listener for all hooks', () => {
    const addListener = vi.spyOn(window, 'addEventListener');

    renderKeyboard({ key: KEYS.ESCAPE, callback: vi.fn() });
    renderKeyboard({ key: KEYS.ENTER, callback: vi.fn() });

    expect(
      addListener.mock.calls.filter(([type]) => type === 'keydown'),
    ).toHaveLength(1);
  });
});

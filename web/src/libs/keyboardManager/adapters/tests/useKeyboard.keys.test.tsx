import { cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { KEYS, POPULAR_KEYS, renderKeyboard } from './keyboardHarness';

afterEach(cleanup);

describe('useKeyboard popular keys', () => {
  it.each(POPULAR_KEYS)(
    'fires the callback registered for %j only on that key',
    (key) => {
      const callback = vi.fn();
      const { press } = renderKeyboard({ key, callback });

      press(key);

      expect(callback).toHaveBeenCalledOnce();
      expect(callback.mock.calls[0]?.[0]).toBeInstanceOf(KeyboardEvent);
      expect(callback.mock.calls[0]?.[0].key).toBe(key);

      POPULAR_KEYS.filter((other) => other !== key).forEach((other) =>
        press(other),
      );

      expect(callback).toHaveBeenCalledOnce();
    },
  );

  it('treats a lowercase and uppercase letter as different keys', () => {
    const lower = vi.fn();
    const upper = vi.fn();

    const lowerHook = renderKeyboard({ key: 'a', callback: lower });
    const upperHook = renderKeyboard({ key: 'A', callback: upper });

    lowerHook.press('a');

    expect(lower).toHaveBeenCalledOnce();
    expect(upper).not.toHaveBeenCalled();

    upperHook.press('A');

    expect(upper).toHaveBeenCalledOnce();
    expect(lower).toHaveBeenCalledOnce();
  });

  it('keeps a separate queue per key', () => {
    const escape = vi.fn();
    const enter = vi.fn();
    const arrowDown = vi.fn();

    const keyboard = renderKeyboard({ key: KEYS.ESCAPE, callback: escape });

    renderKeyboard({ key: KEYS.ENTER, callback: enter });
    renderKeyboard({ key: KEYS.ARROW_DOWN, callback: arrowDown });

    keyboard.press(KEYS.ENTER);

    expect(enter).toHaveBeenCalledOnce();
    expect(escape).not.toHaveBeenCalled();
    expect(arrowDown).not.toHaveBeenCalled();

    keyboard.press(KEYS.ARROW_DOWN);

    expect(arrowDown).toHaveBeenCalledOnce();
    expect(escape).not.toHaveBeenCalled();

    keyboard.press(KEYS.ESCAPE);

    expect(escape).toHaveBeenCalledOnce();
  });

  it('matches on event.key regardless of modifier state', () => {
    const callback = vi.fn();
    const { press } = renderKeyboard({ key: 'a', callback });

    press('a', { ctrlKey: true });
    press('a', { metaKey: true, shiftKey: true });

    expect(callback).toHaveBeenCalledTimes(2);
  });
});

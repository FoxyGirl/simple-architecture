import { fireEvent, renderHook } from '@testing-library/react';

import { useKeyboard } from '../useKeyboard';

export const KEYS = {
  ESCAPE: 'Escape',
  ENTER: 'Enter',
  TAB: 'Tab',
  BACKSPACE: 'Backspace',
  DELETE: 'Delete',
  ARROW_UP: 'ArrowUp',
  ARROW_DOWN: 'ArrowDown',
  ARROW_LEFT: 'ArrowLeft',
  ARROW_RIGHT: 'ArrowRight',
} as const;

export const POPULAR_KEYS = [
  KEYS.ESCAPE,
  KEYS.ENTER,
  ' ',
  KEYS.TAB,
  KEYS.BACKSPACE,
  KEYS.DELETE,
  KEYS.ARROW_UP,
  KEYS.ARROW_DOWN,
  KEYS.ARROW_LEFT,
  KEYS.ARROW_RIGHT,
  '/',
  'F1',
] as const;

type KeyboardOptions = {
  key: string;
  callback: (event: KeyboardEvent) => void;
  disabled?: boolean;
};

export const renderKeyboard = (initialProps: KeyboardOptions) => {
  let props = initialProps;

  const view = renderHook((current: KeyboardOptions) => useKeyboard(current), {
    initialProps,
  });

  const press = (key: string, init?: KeyboardEventInit) => {
    fireEvent.keyDown(window, { key, ...init });
  };

  const update = (next: Partial<KeyboardOptions>) => {
    props = { ...props, ...next };
    view.rerender(props);
  };

  return { unmount: view.unmount, press, update };
};

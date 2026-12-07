import type { WrappedCallbackRef } from '../../types';

export const makeRef = (
  callback: (event: KeyboardEvent) => void = () => {},
): WrappedCallbackRef => ({ current: { callback } });

export const press = (key: string, init: KeyboardEventInit = {}) => {
  window.dispatchEvent(new KeyboardEvent('keydown', { key, ...init }));
};

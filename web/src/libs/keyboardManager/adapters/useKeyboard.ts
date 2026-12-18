import {
  useRef,
  useLayoutEffect,
  useCallback,
  useSyncExternalStore,
} from 'react';

import type { Key, Callback, WrappedCallback } from '../types';

import { addCallback } from '../core';

type Props = {
  key: Key;
  callback: Callback;
  disabled?: boolean;
};

export const useKeyboard = ({ key, callback, disabled = false }: Props) => {
  const wrappedCallback = useRef<WrappedCallback>(null);

  useLayoutEffect(() => {
    wrappedCallback.current = { callback };
  }, [callback]);

  const subscribe = useCallback(() => {
    if (disabled) {
      return () => null;
    }

    const removeCallback = addCallback({ key, wrappedCallback });
    return removeCallback;
  }, [key, disabled]);

  useSyncExternalStore(subscribe, () => null);
};

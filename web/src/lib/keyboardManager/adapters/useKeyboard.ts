import {
  useRef,
  useState,
  useLayoutEffect,
  useCallback,
  useSyncExternalStore,
} from 'react';
import { addCallback } from '../core';
import type { Key, Callback, WrappedCallback } from '../types';

type Props = {
  key: Key;
  callback: Callback;
  disabled?: boolean;
};

let globalCounter = 0;

export const useKeyboard = ({ key, callback, disabled = false }: Props) => {
  const [value] = useState(() => {
    globalCounter += 1;
    return globalCounter;
  });
  const wrappedCallback = useRef<WrappedCallback>(null);

  useLayoutEffect(() => {
    wrappedCallback.current = { callback, num: value };
  }, [callback, value]);

  const subscribe = useCallback(() => {
    if (disabled) {
      return () => null;
    }

    const removeCallback = addCallback({ key, wrappedCallback });
    return removeCallback;
  }, [key, disabled]);

  useSyncExternalStore(subscribe, () => null);
};

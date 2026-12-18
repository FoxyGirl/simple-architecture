import type { WrappedCallbackRef, Key, Queue } from '../types';

import { addEventListener, removeEventListener } from './event';
import { allQueuesAreEmpty, getOrCreateQueue } from './queue';

type RemoveCallbackParams = {
  queue: Queue;
  wrappedCallback: WrappedCallbackRef;
};

const removeCallback = ({ queue, wrappedCallback }: RemoveCallbackParams) => {
  const index = queue.findIndex(
    (queueCallback) => queueCallback === wrappedCallback,
  );

  if (index !== -1) {
    queue.splice(index, 1);
  }

  if (allQueuesAreEmpty()) {
    removeEventListener();
  }
};

export type AddCallbackParams = {
  key: Key;
  wrappedCallback: WrappedCallbackRef;
};

export const addCallback = ({ key, wrappedCallback }: AddCallbackParams) => {
  const needEventListener = allQueuesAreEmpty();

  const queue = getOrCreateQueue(key);
  queue.push(wrappedCallback);

  if (needEventListener) {
    addEventListener();
  }

  return () => removeCallback({ queue, wrappedCallback });
};

import type { WrappedCallbackRef, Key, Queue } from '../types';
import { allQueuesAreEmpty, getOrCreateQueue } from './queue';
import { addEventListener, removeEventListener } from './event';

type RemoveCallbackParams = {
  queue: Queue;
  wrappedCallback: WrappedCallbackRef;
};

const removeCallback = ({ queue, wrappedCallback }: RemoveCallbackParams) => {
  const index = queue.findIndex(
    (queueCallback) => queueCallback === wrappedCallback,
  );

  console.log('===== removeCallback', queue, wrappedCallback.current, index);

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

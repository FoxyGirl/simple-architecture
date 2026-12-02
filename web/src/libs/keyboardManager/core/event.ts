import { getQueue } from './queue';

const onKeyDown = (event: KeyboardEvent) => {
  const key = event.key;
  const queue = getQueue(key);

  if (!queue || queue.length === 0) {
    return;
  }

  const wrappedCallbackRef = queue[queue.length - 1];
  wrappedCallbackRef?.current?.callback(event);
};

export const addEventListener = () => {
  window.addEventListener('keydown', onKeyDown);
};

export const removeEventListener = () => {
  window.removeEventListener('keydown', onKeyDown);
};

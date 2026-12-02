const listeners = new Set<() => void>();

let frame: number | null = null;

const notify = () => {
  frame = null;
  listeners.forEach((listener) => listener());
};

const handleResize = () => {
  if (frame !== null) {
    return;
  }

  frame = requestAnimationFrame(notify);
};

export const subscribe = (callback: () => void) => {
  listeners.add(callback);

  if (listeners.size === 1) {
    window.addEventListener('resize', handleResize);
  }

  const unsubscribe = () => {
    listeners.delete(callback);

    if (listeners.size === 0) {
      window.removeEventListener('resize', handleResize);

      if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
    }
  };

  return unsubscribe;
};

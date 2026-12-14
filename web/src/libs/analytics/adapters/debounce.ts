/**
 * The search-input silence window (PRD 015): one debounced input event per
 * ~600 ms of typing silence instead of one event per keystroke.
 */
export const SEARCH_INPUT_DEBOUNCE_MS = 600;

/** A trailing-edge debouncer: `schedule` arms it, `cancel` disarms it. */
export type Debouncer<A extends unknown[] = []> = {
  schedule: (...args: A) => void;
  cancel: () => void;
};

/**
 * Creates a trailing-edge debouncer over `invoke`: every `schedule` call
 * restarts the silence window with the latest arguments, so a burst of
 * calls produces exactly one invocation `delayMs` after the last one.
 * `cancel` drops the pending invocation — a search submit within the
 * window cancels the pending input event (PRD 015).
 */
export const createDebouncer = <A extends unknown[]>(
  invoke: (...args: A) => void,
  delayMs: number = SEARCH_INPUT_DEBOUNCE_MS,
): Debouncer<A> => {
  let timer: ReturnType<typeof setTimeout> | null = null;

  const cancel = (): void => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  };

  return {
    schedule: (...args: A) => {
      cancel();
      timer = setTimeout(() => {
        timer = null;
        invoke(...args);
      }, delayMs);
    },
    cancel,
  };
};

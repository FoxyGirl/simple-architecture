import { useEffect, useState } from 'react';

type DelayedFlagParams = {
  value: boolean;
  delayMs: number;
};

/**
 * The delayed rising-edge flag behind the Timeline's anti-flash guard: a
 * `value` that turns true is exposed only after it has held for `delayMs`,
 * so states that settle sooner never render, while a `value` that turns
 * false is exposed immediately, its pending timer cancelled.
 */
export const useDelayedFlag = ({ value, delayMs }: DelayedFlagParams) => {
  const [prevValue, setPrevValue] = useState(value);
  const [isDelayedValue, setIsDelayedValue] = useState(false);

  // The documented render-phase adjustment: every `value` change starts a
  // new episode with the flag cleared, so a re-risen value waits for its
  // own timer instead of exposing a stale elapsed flag.
  if (value !== prevValue) {
    setPrevValue(value);
    setIsDelayedValue(false);
  }

  useEffect(() => {
    if (!value) return;

    const timer = setTimeout(() => setIsDelayedValue(true), delayMs);

    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return isDelayedValue;
};

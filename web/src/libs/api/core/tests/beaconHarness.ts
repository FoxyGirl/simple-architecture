export type BeaconCall = { url: string; data: unknown };

export type BeaconHarness = {
  calls: BeaconCall[];
  setup: () => void;
  teardown: () => void;
  setResult: (result: boolean) => void;
  failWith: (error: Error) => void;
  removeSendBeacon: () => void;
};

/**
 * Harness: a recording `navigator.sendBeacon` fake with a configurable
 * verdict and failure mode — no browser networking is involved. `setup`
 * installs the fake over the happy-dom native, `teardown` restores the
 * original descriptor and clears the recorded state.
 */
export const createBeaconHarness = (): BeaconHarness => {
  const calls: BeaconCall[] = [];

  let result = true;
  let failure: Error | null = null;
  let descriptor: PropertyDescriptor | undefined;
  let installed = false;

  const sendBeacon = (url: string, data?: unknown): boolean => {
    calls.push({ url, data });

    if (failure !== null) {
      throw failure;
    }

    return result;
  };

  return {
    calls,
    setup: () => {
      if (installed) return;

      descriptor = Object.getOwnPropertyDescriptor(navigator, 'sendBeacon');
      Object.defineProperty(navigator, 'sendBeacon', {
        value: sendBeacon,
        configurable: true,
        writable: true,
      });
      installed = true;
    },
    teardown: () => {
      if (!installed) return;

      if (descriptor) {
        Object.defineProperty(navigator, 'sendBeacon', descriptor);
      } else {
        delete (navigator as { sendBeacon?: unknown }).sendBeacon;
      }
      installed = false;
      calls.length = 0;
      result = true;
      failure = null;
    },
    setResult: (value) => {
      result = value;
    },
    failWith: (error) => {
      failure = error;
    },
    removeSendBeacon: () => {
      // An own `undefined` hides the native prototype method (happy-dom).
      (navigator as { sendBeacon?: unknown }).sendBeacon = undefined;
    },
  };
};

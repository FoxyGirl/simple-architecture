type SseListener = (event: MessageEvent<string>) => void;

/**
 * A fake global `EventSource`: records every created instance, lets a test
 * emit a named event with a raw payload and reports whether the source was
 * closed. No socket is involved.
 */
export class FakeEventSource {
  static instances: FakeEventSource[] = [];

  readonly listeners = new Map<string, Set<SseListener>>();
  readonly url: string;
  closed = false;

  constructor(url: string) {
    this.url = url;
    FakeEventSource.instances.push(this);
  }

  addEventListener(type: string, listener: SseListener): void {
    const listeners = this.listeners.get(type) ?? new Set<SseListener>();

    listeners.add(listener);
    this.listeners.set(type, listeners);
  }

  close(): void {
    this.closed = true;
  }

  emit(type: string, data: string): void {
    this.listeners
      .get(type)
      ?.forEach((listener) =>
        listener({ data } as unknown as MessageEvent<string>),
      );
  }
}

export const resetFakeEventSources = (): void => {
  FakeEventSource.instances = [];
};

export const lastEventSource = (): FakeEventSource => {
  const eventSource = FakeEventSource.instances.at(-1);

  if (eventSource === undefined) {
    throw new Error('No EventSource has been created yet.');
  }

  return eventSource;
};

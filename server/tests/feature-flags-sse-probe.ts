import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import { createApp } from '@server/app';

export type FlagEvent = {
  event: string;
  data: unknown;
};

export type FlagStream = {
  status: number;
  contentType: string | null;
  nextEvent: () => Promise<FlagEvent>;
  close: () => void;
};

/** Boots the exported app on an ephemeral port and returns its origin. */
export const startServer = async (): Promise<{
  server: Server;
  origin: string;
}> => {
  const server = createApp().listen(0);

  await new Promise<void>((resolve) => server.once('listening', resolve));

  const { port } = server.address() as AddressInfo;

  return { server, origin: `http://127.0.0.1:${port}` };
};

/** Stops the server and drops every open connection after it. */
export const stopServer = async (server: Server): Promise<void> => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
    server.closeAllConnections();
  });
};

// Parses one SSE frame: named event plus the concatenated data lines. A
// comment-only frame (the heartbeat) has no data and resolves to `null`.
const parseFrame = (frame: string): FlagEvent | null => {
  let event = 'message';
  let data = '';

  for (const line of frame.split('\n')) {
    if (line.startsWith(':')) continue;
    if (line.startsWith('event: ')) event = line.slice('event: '.length);
    else if (line.startsWith('data: ')) data += line.slice('data: '.length);
  }

  if (data === '') return null;

  return { event, data: JSON.parse(data) as unknown };
};

/**
 * Opens the flag SSE stream and reads it frame by frame. `nextEvent` resolves
 * with the next parsed frame in arrival order, so a test that expects no event
 * asserts on the following one — a stray broadcast cannot hide behind a
 * timeout.
 */
export const openFlagStream = async (origin: string): Promise<FlagStream> => {
  const controller = new AbortController();
  const response = await fetch(`${origin}/api/feature-flags/events`, {
    signal: controller.signal,
    headers: { Accept: 'text/event-stream' },
  });
  const reader = response.body?.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  const nextEvent = async (): Promise<FlagEvent> => {
    for (;;) {
      const boundary = buffer.indexOf('\n\n');

      if (boundary !== -1) {
        const frame = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);

        const event = parseFrame(frame);

        if (event !== null) return event;

        continue;
      }

      if (reader === undefined) throw new Error('The stream has no body.');

      const { value, done } = await reader.read();

      if (done) throw new Error('The stream ended before an event arrived.');

      buffer += decoder.decode(value, { stream: true });
    }
  };

  return {
    status: response.status,
    contentType: response.headers.get('content-type'),
    nextEvent,
    close: () => {
      controller.abort();
      void reader?.cancel().catch(() => {});
    },
  };
};

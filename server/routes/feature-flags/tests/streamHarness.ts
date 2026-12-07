import type { Request, Response } from 'express';
import { vi } from 'vitest';

import { streamFeatureFlags } from '../stream';

export type StreamStub = {
  res: Response;
  chunks: string[];
  close: () => void;
};

const opened: StreamStub[] = [];

// A minimal Express response stub: `write` collects frames, `on` records the
// disconnect handler. No socket is involved — the app-level suite proves the
// real-socket behavior.
export const openFlagStreamStub = (): StreamStub => {
  const chunks: string[] = [];
  const closeHandlers: Array<() => void> = [];

  const res = {
    writeHead: vi.fn(),
    flushHeaders: vi.fn(),
    write: vi.fn((chunk: string) => {
      chunks.push(chunk);
      return true;
    }),
    on: vi.fn((event: string, handler: () => void) => {
      if (event === 'close') closeHandlers.push(handler);
    }),
  } as unknown as Response;

  const req = { on: vi.fn() } as unknown as Request;

  streamFeatureFlags(req, res);

  const stream: StreamStub = {
    res,
    chunks,
    close: () => {
      closeHandlers.forEach((handler) => handler());

      const index = opened.indexOf(stream);

      if (index !== -1) opened.splice(index, 1);
    },
  };

  opened.push(stream);

  return stream;
};

/** Disconnects every stub a test left open. */
export const closeAllStreamStubs = (): void => {
  opened.splice(0).forEach((stream) => stream.close());
};

/** The JSON payload of a frame's `data:` line. */
export const dataOf = (frame: string | undefined): unknown => {
  const line = frame?.split('\n').find((part) => part.startsWith('data: '));

  return line === undefined
    ? undefined
    : JSON.parse(line.slice('data: '.length));
};

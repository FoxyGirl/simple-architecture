import type { Request, Response } from 'express';

import { getAllFlags } from './storage';

const FLAGS_EVENT = 'flags';
const HEARTBEAT_MS = 30_000;
const HEARTBEAT_FRAME = ': ping\n\n';

// Connected SSE clients, one entry per open response. Module scope, like the
// storage itself: every request handled by this process shares this registry,
// and a successful mutation in any of them reaches every open stream.
const clients = new Set<Response>();

let heartbeat: NodeJS.Timeout | null = null;

const formatFlagsFrame = (): string =>
  `event: ${FLAGS_EVENT}\ndata: ${JSON.stringify(getAllFlags())}\n\n`;

const startHeartbeat = (): void => {
  if (heartbeat !== null) return;

  heartbeat = setInterval(() => {
    for (const client of clients) client.write(HEARTBEAT_FRAME);
  }, HEARTBEAT_MS);

  // An idle keep-alive stream must never keep the process alive on its own.
  heartbeat.unref();
};

const stopHeartbeat = (): void => {
  if (heartbeat === null) return;

  clearInterval(heartbeat);
  heartbeat = null;
};

/** The number of clients currently attached to the stream — the test seam. */
export const countStreamClients = (): number => clients.size;

/** Push the current full flag object to every connected client. */
export const broadcastFlags = (): void => {
  const frame = formatFlagsFrame();

  for (const client of clients) {
    if (client.writableEnded || client.destroyed) continue;

    client.write(frame);
  }
};

/**
 * `GET /api/feature-flags/events` (PRD 013): the public SSE stream of flag
 * changes. A client receives the current full flag object as a named `flags`
 * event immediately on connect — the snapshot that syncs it without a separate
 * read — and the updated object after every successful mutation. An unref-ed
 * heartbeat keeps idle connections alive through proxies; the `close` handler
 * deregisters the client and stops the heartbeat with the last one.
 */
export const streamFeatureFlags = (_req: Request, res: Response): void => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });
  res.flushHeaders();

  clients.add(res);
  startHeartbeat();

  res.write(formatFlagsFrame());

  const deregister = () => {
    clients.delete(res);

    if (clients.size === 0) stopHeartbeat();
  };

  res.on('close', deregister);
  res.on('error', deregister);
};

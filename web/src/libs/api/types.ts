/** The HTTP methods the request layer speaks. */
export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

/**
 * The options of `requestJson`: the HTTP method (default GET), a JSON body —
 * any defined value is serialized with the matching content type — the query
 * parameters appended to the path, the abort signal and the `keepalive`
 * request flag. The request layer also accepts a bare `AbortSignal` where a
 * caller only needs cancellation.
 */
export type RequestJsonOptions = {
  method?: HttpMethod;
  body?: unknown;
  params?: QueryParam[];
  signal?: AbortSignal;
  /**
   * Sets `keepalive` on the underlying `fetch` (default off): the request
   * outlives the document teardown, so a `pagehide` sender that cannot use
   * the beacon can still deliver. Browsers cap keepalive bodies (~64 KiB per
   * origin), so it stays off for ordinary requests.
   */
  keepalive?: boolean;
};

/**
 * A single query-parameter pair used when building API URLs, e.g.
 * `['genre', 'Comedy']`. Keys and values are form-urlencoded by the request
 * layer (`URLSearchParams`).
 */
export type QueryParam = [key: string, value: string | number];

/**
 * The normalized envelope every push source produces: the event `type` and
 * the raw payload `data`. Parsing the payload is the consumer's job — the
 * transport never interprets it.
 */
export type ServerMessage = {
  type: string;
  data: string;
};

/** Receives every message of the shared server push stream. */
export type ServerMessageHandler = (message: ServerMessage) => void;

/**
 * The minimum the stream needs from a transport: a listener registry over the
 * source's normalized messages and a teardown. A source owns its connection —
 * including reconnection — so SSE, WebSocket and GraphQL subscription
 * transports all satisfy the same contract.
 */
export type ServerMessageSource = {
  subscribe: (onMessage: ServerMessageHandler) => () => void;
  close: () => void;
};

/**
 * Builds the transport for a stream URL and its event types. This is the
 * injectable test seam and the extension point for another push protocol.
 */
export type CreateServerMessageSource = (options: {
  url: string;
  eventTypes: string[];
}) => ServerMessageSource;

/**
 * The resolved client configuration: the base URL that prefixes every API
 * request, plus the push channel. The default base URL is empty, keeping the
 * request URLs same-origin relative (`/api/...`); an empty `messagesPath`
 * keeps the stream inert. The app supplies `VITE_API_URL`, the messages path
 * and the event types at boot through `configureApi`.
 */
export type ApiConfig = {
  baseUrl: string;
  messagesPath: string;
  eventTypes: string[];
  createMessageSource: CreateServerMessageSource;
};

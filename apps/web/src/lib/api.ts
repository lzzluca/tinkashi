const TOKEN_KEY = "ink-token";

function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token: string | null): void {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    /** What the API said beside its message; on a refused save, the row as it is now (`StaleSave`). */
    public details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

let handleUnauthorized: () => void = () => {};

/** Registers what to do when any request gets a 401 (e.g. expired token). */
function onUnauthorized(handler: () => void): void {
  handleUnauthorized = handler;
}

const UNREACHABLE = "Can't reach the server. Check that the API is running.";

async function toApiError(res: Response): Promise<ApiError> {
  if (res.status === 401) handleUnauthorized();
  // The API always answers { error } JSON; a 5xx without it comes from the
  // dev proxy, which means the API is down.
  const data = (await res.json().catch(() => null)) as { error?: string; details?: unknown } | null;
  const fallback = res.status >= 500 ? UNREACHABLE : res.statusText;
  return new ApiError(res.status, data?.error ?? fallback, data?.details);
}

/** fetch() on the API, turning network failures and error statuses into ApiError. */
async function send(path: string, init: RequestInit): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, init);
  } catch (err) {
    if (init.signal?.aborted) throw err;
    throw new ApiError(0, UNREACHABLE);
  }
  if (!res.ok) throw await toApiError(res);
  return res;
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const res = await send(path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
  put: <T>(path: string, body?: unknown) => request<T>("PUT", path, body),
  patch: <T>(path: string, body?: unknown) => request<T>("PATCH", path, body),
  del: <T>(path: string) => request<T>("DELETE", path),
};

/**
 * Streams an NDJSON response (one JSON object per line) from a POST
 * endpoint. Used by the agent chat, which streams events as they arrive.
 */
async function* streamNDJSON<T>(
  path: string,
  body: unknown,
  signal?: AbortSignal,
): AsyncGenerator<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await send(path, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    signal,
  });

  if (!res.body) throw new ApiError(res.status, "No response body");

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await readOrGiveUp(reader);
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      yield JSON.parse(trimmed) as T;
    }
  }
}

/**
 * While a turn runs the API puts an event on its stream every 15 seconds at
 * least (`alive`, when the turn itself has nothing to say). Three of them
 * missed: the connection or the server is gone.
 */
const STREAM_IDLE_MS = 45_000;

/** One read of the stream, or an error when nothing arrives for STREAM_IDLE_MS. */
async function readOrGiveUp(reader: ReadableStreamDefaultReader<Uint8Array>) {
  let timer: number | undefined;
  const quiet = new Promise<never>((_, reject) => {
    timer = window.setTimeout(() => {
      // Refused first: a cancelled reader answers its pending read as done, and the turn would end with no word.
      reject(new ApiError(0, "Ink went quiet; the turn was stopped. Try again."));
      void reader.cancel();
    }, STREAM_IDLE_MS);
  });
  try {
    return await Promise.race([reader.read(), quiet]);
  } finally {
    clearTimeout(timer);
  }
}

export { getToken, setToken, onUnauthorized, api, streamNDJSON };

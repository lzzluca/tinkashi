import { setTimeout as sleep } from "node:timers/promises";

/**
 * How long an API told to stop waits, still serving, for the turns running.
 * Under the unit's `TimeoutStopSec` (deploy/ink-app-api.service), with
 * the grace taken twice: past that, systemd kills the process wherever it is.
 */
export const SHUTDOWN_LIMIT_MS = 45_000;
/** What the requests in flight, and the turns stopped at the limit, are given to end once the server has closed. */
export const SHUTDOWN_GRACE_MS = 5_000;

/** The turns of Ink running in this process: a turn whose reader has gone is no request in flight. */
export interface RunningTurns {
  running(): number;
  /** Stops each of them as the user's Stop does. */
  stopAll(): void;
}

const within = (work: Promise<unknown>, ms: number): Promise<boolean> =>
  Promise.race([work.then(() => true), sleep(ms, false, { ref: false })]);

/** The server as closing needs it: Fastify's instance. */
export interface ClosingApp {
  close(): Promise<unknown>;
  server: { closeIdleConnections(): void };
}

async function noneRunning(turns: RunningTurns, pollMs: number): Promise<void> {
  while (turns.running() > 0) await sleep(pollMs, undefined, { ref: false });
}

/**
 * Stops taking requests and resolves once the ones in flight are answered and
 * no turn runs. A connection kept alive (the reverse proxy's) is closed as
 * soon as it has no request on it: left open, it would hold the server's
 * close long after its last answer.
 */
async function drained(app: ClosingApp, turns: RunningTurns, pollMs: number): Promise<void> {
  let closed = false;
  const closing = app.close().finally(() => {
    closed = true;
  });
  while (!closed || turns.running() > 0) {
    app.server.closeIdleConnections();
    await sleep(pollMs, undefined, { ref: false });
  }
  await closing;
}

/**
 * Closes the API in order. It keeps serving while the turns running end by
 * themselves, up to the limit: the next process starts only when this one
 * has exited, so a server closed during that wait would refuse everyone for
 * as long as one turn takes. The turns still running at the limit are
 * stopped. Then no new request is taken and the ones in flight are answered,
 * within the grace; a turn that began as the server closed is stopped, and
 * given the grace once more. Resolves when the process may exit.
 */
export async function closeInOrder(
  app: ClosingApp,
  turns: RunningTurns,
  { limitMs = SHUTDOWN_LIMIT_MS, graceMs = SHUTDOWN_GRACE_MS, pollMs = 100 } = {},
): Promise<"finished" | "stopped"> {
  const ended = await within(noneRunning(turns, pollMs), limitMs);
  if (!ended) turns.stopAll();
  const idle = drained(app, turns, pollMs);
  if (await within(idle, graceMs)) return ended ? "finished" : "stopped";
  turns.stopAll();
  await within(idle, graceMs);
  return "stopped";
}

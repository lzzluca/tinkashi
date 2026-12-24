import { setTimeout as sleep } from "node:timers/promises";
import type { AddressInfo } from "node:net";
import { expect, it, vi } from "vitest";
import { buildApp } from "../app.js";
import { closeInOrder, SHUTDOWN_GRACE_MS, SHUTDOWN_LIMIT_MS, type RunningTurns } from "./shutdown.js";

const noTurns: RunningTurns = { running: () => 0, stopAll: () => undefined };
/** Whether the promise has settled, a moment from now. */
/** A server with nothing in flight. */
const quiet = { close: async () => undefined, server: { closeIdleConnections: () => undefined } };
const settled = (work: Promise<unknown>) => Promise.race([work.then(() => true), sleep(50, false)]);

it("lets a request in flight answer before the process may exit, and refuses one that arrives after the signal", async () => {
  const app = await buildApp({ logger: false });
  let enter!: () => void;
  let release!: () => void;
  const entered = new Promise<void>((resolve) => (enter = resolve));
  const released = new Promise<void>((resolve) => (release = resolve));
  app.get("/slow", async () => {
    enter();
    await released;
    return { saved: true };
  });
  await app.listen({ port: 0, host: "127.0.0.1" });
  const url = `http://127.0.0.1:${(app.server.address() as AddressInfo).port}`;

  const inFlight = fetch(`${url}/slow`);
  await entered;
  const closing = closeInOrder(app, noTurns);

  expect(await settled(closing)).toBe(false);
  // Refused: no connection is taken any more (or a 503, on a connection kept open).
  expect([503, "refused"]).toContain(await fetch(`${url}/health`).then((res) => res.status, () => "refused"));

  release();
  const answer = await inFlight;
  expect(answer.status).toBe(200);
  expect(await answer.json()).toEqual({ saved: true });
  // The connection the answer came on is kept alive by the client: it does not hold the close.
  expect(await closing).toBe("finished");
});

it("keeps serving while it waits for a turn: a request arriving after the signal is answered, and refused once the turn has ended and the server closes", async () => {
  const app = await buildApp({ logger: false });
  await app.listen({ port: 0, host: "127.0.0.1" });
  const url = `http://127.0.0.1:${(app.server.address() as AddressInfo).port}`;
  const health = () => fetch(`${url}/health`).then((res) => res.status, () => "refused");

  let running = 1;
  const closing = closeInOrder(app, { running: () => running, stopAll: () => undefined }, { pollMs: 5 });
  expect(await settled(closing)).toBe(false);
  expect(await health()).toBe(200);

  running = 0;
  expect(await closing).toBe("finished");
  expect(await health()).toBe("refused");
});

it("waits for a turn that runs with no reader: it is no request, and closing the server alone would not wait for it", async () => {
  let running = 1;
  const stopAll = vi.fn();
  const close = vi.fn(quiet.close);
  const closing = closeInOrder({ ...quiet, close }, { running: () => running, stopAll }, { pollMs: 5 });
  expect(await settled(closing)).toBe(false);
  // Still listening: the server is closed only once no turn runs.
  expect(close).not.toHaveBeenCalled();
  running = 0;
  expect(await closing).toBe("finished");
  expect(close).toHaveBeenCalledTimes(1);
  expect(stopAll).not.toHaveBeenCalled();
});

it("stops the turns still running at the limit, as Stop does, and lets the process exit after the grace at the latest", async () => {
  let running = 2;
  const stopAll = vi.fn();
  // A turn that does not end even when stopped: the grace bounds the wait.
  const stuck = closeInOrder(quiet, { running: () => running, stopAll }, { limitMs: 20, graceMs: 20, pollMs: 5 });
  expect(await stuck).toBe("stopped");
  expect(stopAll).toHaveBeenCalled();
  running = 0;
});

it("keeps the limit and the grace, taken twice at the worst, under the 60 seconds the unit gives a stop", () => {
  expect(SHUTDOWN_LIMIT_MS + 2 * SHUTDOWN_GRACE_MS).toBeLessThan(60_000);
});

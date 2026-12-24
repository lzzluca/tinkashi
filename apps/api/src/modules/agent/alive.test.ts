import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AgentStreamEvent } from "@ink/shared";
import { ALIVE_EVERY_MS, keptAlive } from "./alive.js";

/** The API says a turn is alive while nothing else is on its stream (GitHub issue #301, 11-real-book-test/26). */

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** Everything a stream carries, read as the route reads it, with the clock moved to its end. */
async function read(events: AsyncGenerator<AgentStreamEvent>): Promise<{ seen: AgentStreamEvent[]; failed: unknown }> {
  const seen: AgentStreamEvent[] = [];
  let failed: unknown = null;
  const reading = (async () => {
    try {
      for await (const event of keptAlive(events)) seen.push(event);
    } catch (err) {
      failed = err;
    }
  })();
  await vi.runAllTimersAsync();
  await reading;
  return { seen, failed };
}

describe("a turn's stream, kept alive", () => {
  it("is every 15 seconds", () => {
    expect(ALIVE_EVERY_MS).toBe(15_000);
  });

  it("carries the event for each pace the turn stays silent, between the turn's own events and in their order", async () => {
    const { seen } = await read(
      (async function* (): AsyncGenerator<AgentStreamEvent> {
        await wait(ALIVE_EVERY_MS * 2 + 1000);
        yield { type: "text_delta", text: "Here." };
        await wait(ALIVE_EVERY_MS - 1000);
        yield { type: "done", turnId: "t" };
      })(),
    );
    expect(seen).toEqual([{ type: "alive" }, { type: "alive" }, { type: "text_delta", text: "Here." }, { type: "done", turnId: "t" }]);
  });

  it("sends nothing once the turn has ended, or was stopped: no timer is left", async () => {
    const { seen } = await read(
      (async function* (): AsyncGenerator<AgentStreamEvent> {
        yield { type: "text_delta", text: "Stopped." };
      })(),
    );
    expect(seen).toEqual([{ type: "text_delta", text: "Stopped." }]);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("lets a turn's failure through, and leaves no timer", async () => {
    const { seen, failed } = await read(
      (async function* (): AsyncGenerator<AgentStreamEvent> {
        await wait(ALIVE_EVERY_MS + 1);
        throw new Error("the turn broke");
      })(),
    );
    expect(seen).toEqual([{ type: "alive" }]);
    expect(failed).toEqual(new Error("the turn broke"));
    expect(vi.getTimerCount()).toBe(0);
  });
});

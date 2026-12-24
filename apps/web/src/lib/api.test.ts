// @vitest-environment jsdom
// The wait on a silent stream (GitHub issue #301, 11-real-book-test/26).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AgentStreamEvent } from "@ink/shared";
import { ApiError, streamNDJSON } from "./api";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** A stream the test writes lines into, served as the answer to the chat's POST. */
function served() {
  let controller!: ReadableStreamDefaultController<Uint8Array>;
  const body = new ReadableStream<Uint8Array>({ start: (c) => void (controller = c) });
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, status: 200, body })));
  const encoder = new TextEncoder();
  return {
    line: (event: AgentStreamEvent) => controller.enqueue(encoder.encode(JSON.stringify(event) + "\n")),
    close: () => controller.close(),
  };
}

async function reading() {
  const seen: AgentStreamEvent[] = [];
  let failed: unknown = null;
  const ended = (async () => {
    try {
      for await (const event of streamNDJSON<AgentStreamEvent>("/agent/chat", {})) seen.push(event);
    } catch (err) {
      failed = err;
    }
  })();
  await vi.advanceTimersByTimeAsync(0);
  return { seen, failed: () => failed, ended };
}

describe("the wait on a turn's stream", () => {
  it("does not give up on a stream that carries only the event that says the turn is alive", async () => {
    const stream = served();
    const turn = await reading();
    for (let i = 0; i < 20; i++) {
      await vi.advanceTimersByTimeAsync(15_000);
      stream.line({ type: "alive" });
    }
    stream.line({ type: "text_delta", text: "At last." });
    stream.close();
    await vi.advanceTimersByTimeAsync(0);
    await turn.ended;

    expect(turn.failed()).toBeNull();
    expect(turn.seen.at(-1)).toEqual({ type: "text_delta", text: "At last." });
  });

  it("gives up on one that carries nothing for 45 seconds, and says so", async () => {
    served();
    const turn = await reading();
    await vi.advanceTimersByTimeAsync(44_000);
    expect(turn.failed()).toBeNull();

    await vi.advanceTimersByTimeAsync(1_000);
    await turn.ended;
    expect(turn.failed()).toEqual(new ApiError(0, "Ink went quiet; the turn was stopped. Try again."));
  });
});

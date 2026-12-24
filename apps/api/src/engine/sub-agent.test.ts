import { describe, expect, it } from "vitest";
import type { AgentStreamEvent } from "@ink/shared";
import { calls, generates, handle, mockLLM, says } from "../test/mock-llm.js";
import { memoryBook, type MemoryBook } from "../test/memory-book-store.js";
import { runTurn } from "./chat.js";
import { CUT_LINE, type AgentLog } from "./turn.js";

// ============================================================
// An answer with no text is asked for once more (issue #316). A model that
// thinks before it writes can spend its whole output cap on the thinking and
// answer with nothing: 3 runs in 14 on the trial's model, on 2026-12-02. The
// user then read an error for a scene that a second call writes.
// ============================================================

const silent: AgentLog = { info() {}, warn() {}, error() {} };
const WRITTEN = "She leaves at dawn.\n## Summary\nAnna leaves.\n## Changes\nWritten as prose.";

async function turnOn(book: MemoryBook, llm: ReturnType<typeof mockLLM>): Promise<AgentStreamEvent[]> {
  const events: AgentStreamEvent[] = [];
  const turn = runTurn({ turnId: "turn-1", message: "Scrivi", store: book.store, chat: book.chat, instructions: { account: "", book: "" }, llm, signal: new AbortController().signal, log: silent });
  for await (const event of turn) events.push(event);
  return events;
}
const oneScene = () => memoryBook([{ title: "First", content: "" }]);
const toolAnswer = (llm: ReturnType<typeof mockLLM>): string => JSON.stringify(llm.chat.doStreamCalls[1]?.prompt.filter((m) => m.role === "tool").at(-1));
const said = (events: AgentStreamEvent[]) => events.flatMap((e) => (e.type === "text_delta" ? [e.text] : [])).join("");
const usage = (events: AgentStreamEvent[]) => events.find((e) => e.type === "usage");

describe("a writer's answer that comes back with no text", () => {
  it.each([
    ["cut by the output cap", "length"],
    ["empty", "stop"],
  ] as const)("is asked for once more when it was %s: the scene is written, and the user is told of no cut and no error", async (_name, finish) => {
    const book = oneScene();
    const llm = mockLLM({
      chat: { doStream: [calls("editScenes", { writes: "prose", sceneIds: [handle(book.scenes()[0]!)], instruction: "Write it" }), says("Fatto.")] },
      writer: { doStream: [says("", finish), says(WRITTEN)] },
    });
    const events = await turnOn(book, llm);

    expect(llm.writer.doStreamCalls).toHaveLength(2);
    expect(book.scenes().find((s) => s.status === "proposed")?.content).toBe("She leaves at dawn.");
    expect(events.filter((e) => e.type === "error")).toEqual([]);
    expect(said(events)).toBe("Fatto.");
    expect(toolAnswer(llm)).not.toContain("cut");
    // What the first call used is paid, and counted: two chat steps and two writer calls of the mock's 10 in, 5 out.
    expect(usage(events)).toMatchObject({ inputTokens: 40, outputTokens: 20 });
  });

  it("is asked for once more on a call that is not streamed too: an outline", async () => {
    const book = oneScene();
    const llm = mockLLM({
      chat: { doStream: [calls("createScenes", { instruction: "One more scene" }), says("Fatto.")] },
      writer: { doGenerate: [generates("", "length"), generates("## The station\nAnna waits for the train.")] },
    });
    const events = await turnOn(book, llm);

    expect(llm.writer.doGenerateCalls).toHaveLength(2);
    expect(book.scenes().map((s) => s.title)).toEqual(["First", "The station"]);
    expect(events.filter((e) => e.type === "error")).toEqual([]);
    expect(said(events)).toBe("Fatto.");
  });

  it("is asked for once more and no further: twice with nothing is the failure it was, said as a cut", async () => {
    const book = oneScene();
    const llm = mockLLM({
      chat: { doStream: [calls("editScenes", { writes: "prose", sceneIds: [handle(book.scenes()[0]!)], instruction: "Write it" }), says("Mi dispiace.")] },
      writer: { doStream: async () => says("", "length") },
    });
    const events = await turnOn(book, llm);

    expect(llm.writer.doStreamCalls).toHaveLength(2);
    expect(book.scenes().some((s) => s.status === "proposed")).toBe(false);
    expect(toolAnswer(llm)).toContain("was cut before any text");
    expect(said(events)).toBe(`Mi dispiace.\n\n${CUT_LINE}`);
  });

  it("is not asked for again when it has text, cut or not", async () => {
    const book = oneScene();
    const llm = mockLLM({
      chat: { doStream: [calls("editScenes", { writes: "prose", sceneIds: [handle(book.scenes()[0]!)], instruction: "Write it" }), says("Ecco.")] },
      writer: { doStream: [says("She leaves before the light and", "length"), says(WRITTEN)] },
    });
    await turnOn(book, llm);
    expect(llm.writer.doStreamCalls).toHaveLength(1);
    expect(book.scenes().find((s) => s.status === "proposed")?.content).toBe("She leaves before the light and");
  });
});

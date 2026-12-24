import { describe, expect, it } from "vitest";
import { calls, generates, handle, mockLLM, says } from "../test/mock-llm.js";
import { memoryBook, type MemoryBook } from "../test/memory-book-store.js";
import { runTurn } from "./chat.js";
import type { AgentLog } from "./turn.js";

// ============================================================
// The owner, 2026-12-15: a scene says whether it is an outline or prose, and
// Ink sets it by what it was asked to do, not by the text's length. An outline
// tool makes outlines; editScenes makes what the chat says it writes.
// ============================================================

const silent: AgentLog = { info() {}, warn() {}, error() {} };

async function turnOn(book: MemoryBook, llm: ReturnType<typeof mockLLM>): Promise<void> {
  const turn = runTurn({
    turnId: "turn-1",
    message: "Go",
    store: book.store,
    chat: book.chat,
    instructions: { account: "", book: "" },
    llm,
    signal: new AbortController().signal,
    log: silent,
  });
  for await (const _ of turn);
}

const proposals = (book: MemoryBook) => book.scenes().filter((s) => s.status === "proposed");
const long = Array.from({ length: 200 }, () => "word").join(" ");
const WRITTEN = (text: string) => `${text}\n## Summary\nSomething happens.\n## Changes\nDone.`;

describe("the outline flag Ink sets", () => {
  it("marks the scenes createScenes makes as outlines, however long the writer made them", async () => {
    const book = memoryBook([{ title: "First", content: "Anna finds the letter." }]);
    const llm = mockLLM({
      chat: { doStream: [calls("createScenes", { instruction: "One more scene" }), says("Fatto.")] },
      writer: { doGenerate: generates(`## The station\n${long}`) },
    });
    await turnOn(book, llm);
    expect(proposals(book).map((s) => [s.title, s.outline])).toEqual([["The station", true]]);
  });

  it("marks the scenes splitScene makes as outlines", async () => {
    const book = memoryBook([{ title: "First", content: long }]);
    const llm = mockLLM({
      chat: { doStream: [calls("splitScene", { sceneIds: [handle(book.scenes()[0]!)], instruction: "In two" }), says("Fatto.")] },
      writer: { doGenerate: generates("## One\nAnna reads.\n\n## Two\nAnna leaves.") },
    });
    await turnOn(book, llm);
    expect(proposals(book).map((s) => [s.title, s.outline])).toEqual([
      ["One", true],
      ["Two", true],
    ]);
  });

  it.each([
    ["prose", "A short scene, written.", false],
    ["outline", long, true],
  ] as const)("marks what editScenes writes as the chat says: %s", async (writes, text, outline) => {
    const book = memoryBook([{ title: "First", content: "Anna finds the letter." }]);
    const llm = mockLLM({
      chat: { doStream: [calls("editScenes", { writes, sceneIds: [handle(book.scenes()[0]!)], instruction: "Do it" }), says("Fatto.")] },
      writer: { doStream: says(WRITTEN(text)) },
    });
    await turnOn(book, llm);
    expect(proposals(book).map((s) => [s.content, s.outline])).toEqual([[text, outline]]);
  });

  it("refuses an editScenes call that does not say what it writes: nothing is written", async () => {
    const book = memoryBook([{ title: "First", content: "Anna finds the letter." }]);
    const llm = mockLLM({
      chat: { doStream: [calls("editScenes", { sceneIds: [handle(book.scenes()[0]!)], instruction: "Do it" }), says("Ok.")] },
      writer: { doStream: says(WRITTEN("Never.")) },
    });
    await turnOn(book, llm);
    expect(proposals(book)).toEqual([]);
    expect(llm.writer.doStreamCalls).toHaveLength(0);
  });
});

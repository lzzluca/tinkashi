import { describe, expect, it } from "vitest";
import type { AgentStreamEvent } from "@ink/shared";
import { calls, generates, handle, mockLLM, says } from "../test/mock-llm.js";
import { memoryBook, type MemoryBook } from "../test/memory-book-store.js";
import { runTurn } from "./chat.js";
import { ASK_ABOVE_SCENES, ASK_ABOVE_WORDS, ONE_ANSWER_WORDS } from "./large-write.js";
import type { AgentLog } from "./turn.js";

// ============================================================
// Ink asks before a write that is large (`11-real-book-test/29`, issue #314):
// `editScenes` measures what it was asked before any call to the writer, on
// the mock model and a book held in memory. Nothing is refused: the user is
// told, and decides.
// ============================================================

const silent: AgentLog = { info() {}, warn() {}, error() {} };
const WRITTEN = "New text.\n## Summary\nSomething happens.\n## Changes\nRewritten.";

async function turnOn(book: MemoryBook, llm: ReturnType<typeof mockLLM>, message = "Traduci"): Promise<AgentStreamEvent[]> {
  const events: AgentStreamEvent[] = [];
  const turn = runTurn({ turnId: crypto.randomUUID(), message, store: book.store, chat: book.chat, instructions: { account: "", book: "" }, llm, signal: new AbortController().signal, log: silent });
  for await (const event of turn) events.push(event);
  return events;
}

const words = (n: number) => "word ".repeat(n).trim();
const bookOf = (...lengths: number[]) => memoryBook(lengths.map((n, i) => ({ title: `Scene ${i + 1}`, content: words(n) })));
const ids = (book: MemoryBook) => book.scenes().map(handle);
/** A model whose chat makes this one call and then answers, and whose writer answers every scene. */
const asking = (input: object) =>
  mockLLM({
    chat: { doStream: [calls("editScenes", { writes: "prose", ...input }), says("Ok.")] },
    // Every scene it is asked to write; and the one-line summary the turn gives a scene of prose that has none.
    writer: { doStream: async () => says(WRITTEN), doGenerate: async () => generates("Something happens.") },
  });
/** What the tool answered in this turn, as the chat model read it: the last tool message of its next request. */
const answer = (llm: ReturnType<typeof mockLLM>): string => JSON.stringify(llm.chat.doStreamCalls[1]?.prompt.filter((m) => m.role === "tool").at(-1));
const proposals = (book: MemoryBook) => book.scenes().filter((s) => s.status === "proposed").length;

describe("editScenes, asked for a large write", () => {
  it("has its measures: 20,000 words, 15 scenes, 4,500 words for one answer", () => {
    expect([ASK_ABOVE_WORDS, ASK_ABOVE_SCENES, ONE_ANSWER_WORDS]).toEqual([20_000, 15, 4_500]);
  });

  it("writes at once what is under every measure", async () => {
    const book = bookOf(...Array<number>(ASK_ABOVE_SCENES).fill(100));
    const llm = asking({ sceneIds: ids(book), instruction: "Translate" });
    await turnOn(book, llm);
    expect(proposals(book)).toBe(ASK_ABOVE_SCENES);
    expect(answer(llm)).not.toContain("askFirst");
  });

  it.each([
    ["more scenes than the measure", () => bookOf(...Array<number>(ASK_ABOVE_SCENES + 1).fill(10)), `"scenes":${ASK_ABOVE_SCENES + 1},"words":${(ASK_ABOVE_SCENES + 1) * 10}`],
    ["more words than the measure, in few scenes", () => bookOf(4_000, 4_000, 4_000, 4_000, 4_001), `"scenes":5,"words":20001`],
  ])("writes nothing and answers with the figures when asked for %s", async (_name, make, figures) => {
    const book = make();
    const llm = asking({ sceneIds: ids(book), instruction: "Translate" });
    const events = await turnOn(book, llm);

    expect(proposals(book)).toBe(0);
    expect(llm.writer.doStreamCalls).toHaveLength(0);
    expect(events.filter((e) => e.type === "scenes")).toEqual([]);
    expect(answer(llm)).toContain(`"askFirst":true`);
    expect(answer(llm)).toContain(figures);
  });

  it("names a scene too long for one answer, and writes it only on a yes: at the measure it is written at once", async () => {
    const fits = bookOf(ONE_ANSWER_WORDS);
    await turnOn(fits, asking({ sceneIds: ids(fits), instruction: "Rewrite" }));
    expect(proposals(fits)).toBe(1);

    const book = bookOf(100, ONE_ANSWER_WORDS + 1);
    const llm = asking({ sceneIds: ids(book), instruction: "Rewrite" });
    await turnOn(book, llm);
    expect(proposals(book)).toBe(0);
    expect(answer(llm)).toContain(`"tooLongForOneAnswer":[{`);
    expect(answer(llm)).toContain(`"title":"Scene 2","words":${ONE_ANSWER_WORDS + 1}`);
    expect(answer(llm)).not.toContain(`"title":"Scene 1","words"`);
  });

  it("runs on the user's yes: the same call with `confirmed`, in the turn after the question", async () => {
    const book = bookOf(...Array<number>(ASK_ABOVE_SCENES + 1).fill(10));
    await turnOn(book, asking({ sceneIds: ids(book), instruction: "Translate" }));
    expect(proposals(book)).toBe(0);

    const llm = asking({ sceneIds: ids(book), instruction: "Translate", confirmed: true });
    await turnOn(book, llm, "Sì, vai");
    expect(proposals(book)).toBe(ASK_ABOVE_SCENES + 1);
    expect(answer(llm)).not.toContain("askFirst");
  });

  it("does not take a yes the user never gave: `confirmed` with no question in the turn before is asked all the same", async () => {
    const book = bookOf(...Array<number>(ASK_ABOVE_SCENES + 1).fill(10));
    const llm = asking({ sceneIds: ids(book), instruction: "Translate", confirmed: true });
    await turnOn(book, llm);
    expect(proposals(book)).toBe(0);
    expect(answer(llm)).toContain(`"askFirst":true`);

    // Nor a yes to a question of an earlier turn: a turn about something else stands between.
    await turnOn(book, mockLLM({ chat: { doStream: [says("Ciao.")] } }), "Ciao");
    const later = asking({ sceneIds: ids(book), instruction: "Translate", confirmed: true });
    await turnOn(book, later, "Traduci tutto");
    expect(proposals(book)).toBe(0);
  });
});

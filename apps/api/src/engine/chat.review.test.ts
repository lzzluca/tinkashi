import { describe, expect, it } from "vitest";
import type { AgentStreamEvent } from "@ink/shared";
import { calls, mockLLM, says } from "../test/mock-llm.js";
import { memoryBook, type MemoryBook } from "../test/memory-book-store.js";
import { runTurn } from "./chat.js";
import { loadPrompt } from "./prompts.js";
import { REVIEW_CHECKS, type ReviewCheck } from "./review-checks.js";
import type { AgentLog } from "./turn.js";

// ============================================================
// A review, one check at a time (pitch 36, `36-review-in-parts/01`, issue
// #378): a turn whose chat calls `review` with a `check`, on the mock model
// and a book held in memory. What is read here is the reviewer's prompt.
// ============================================================

const silent: AgentLog = { info() {}, warn() {}, error() {} };
const TEXT = "Elena reaches the church late. The mayor holds her hand too long.";
const INSTRUCTIONS = "The book is told in the present tense.";

async function reviewed(book: MemoryBook, check: ReviewCheck) {
  const llm = mockLLM({ chat: { doStream: [calls("review", { check }), says("Fatto.")] }, writer: { doStream: says("It holds.") } });
  const events: AgentStreamEvent[] = [];
  const turn = runTurn({
    turnId: "turn-1",
    message: "Rivedi",
    store: book.store,
    chat: book.chat,
    instructions: { account: "", book: INSTRUCTIONS },
    llm,
    signal: new AbortController().signal,
    log: silent,
  });
  for await (const event of turn) events.push(event);
  const call = llm.writer.doStreamCalls[0];
  const system = call?.prompt.flatMap((m) => (m.role === "system" ? [m.content] : [])).join("\n") ?? null;
  return { events, system, toolResults: JSON.stringify(llm.chat.doStreamCalls[1]?.prompt.filter((m) => m.role === "tool")) };
}

const written = () => {
  const book = memoryBook([{ title: "The funeral", content: TEXT }]);
  book.setPlot("A woman comes back for her father's funeral.");
  return book;
};
const fileOf = (check: ReviewCheck) => loadPrompt(`reviewer-checks/${check}.md`).split("\n")[0]!;

describe("a review's check", () => {
  it.each(REVIEW_CHECKS.filter((check) => check !== "framework"))("%s: the reviewer reads the shared prompt, the book, then this check's file and counts, and the user's instructions last", async (check) => {
    const { system } = await reviewed(written(), check);
    const order = ["You review a novel", "# The novel", fileOf(check), "# Counts", INSTRUCTIONS].map((part) => system!.indexOf(part));
    expect(order.every((at) => at >= 0)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    // One check a call: no other check's file is in the prompt.
    for (const other of REVIEW_CHECKS) if (other !== check) expect(system).not.toContain(fileOf(other));
  });

  it("hands the scenes whole to the checks on what happens in them, and not to the others", async () => {
    for (const check of ["scenes", "causes", "pace"] as const) expect((await reviewed(written(), check)).system).toContain(TEXT);
    // A title and a line for each: here the scene has no summary, so its first line stands for it.
    for (const check of ["plot", "coverage"] as const) expect((await reviewed(written(), check)).system).toContain("**The funeral** [other]: ");
  });

  it("opens two checks of the same reading with the same text, up to the end of the book: what a provider's cache can serve", async () => {
    const upToTheCheck = async (check: ReviewCheck) => {
      const { system } = await reviewed(written(), check);
      return system!.slice(0, system!.indexOf(fileOf(check)));
    };
    expect(await upToTheCheck("causes")).toBe(await upToTheCheck("pace"));
    expect(await upToTheCheck("plot")).toBe(await upToTheCheck("coverage"));
    expect((await upToTheCheck("causes")).length).toBeGreaterThan(1000);
  });

  it("the plot's check alone holds the plot's questions", async () => {
    expect((await reviewed(written(), "plot")).system).toContain("**Protagonist**:");
    expect((await reviewed(written(), "causes")).system).not.toContain("**Protagonist**:");
  });

  it("makes no call for a check the book cannot answer, and tells the chat why", async () => {
    const noFramework = await reviewed(written(), "framework");
    expect(noFramework.system).toBeNull();
    expect(noFramework.toolResults).toContain("No framework is chosen for this book");
    expect(noFramework.events.some((e) => e.type === "review")).toBe(false);

    const empty = await reviewed(memoryBook(), "coverage");
    expect(empty.system).toBeNull();
    expect(empty.toolResults).toContain("needs a plot and scenes");
  });
});

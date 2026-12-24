import { expect, it } from "vitest";
import { mockLLM, says } from "../test/mock-llm.js";
import { memoryBook } from "../test/memory-book-store.js";
import { runTurn } from "./chat.js";

// Drizzle's failed query carries its parameters in its message, its stack and `params`: for the book's store, the book.
it("logs the cause of a failed query of the store, and nothing of the text it held", async () => {
  const SECRET = "the text of a scene";
  const book = memoryBook();
  const failed = Object.assign(new Error(`Failed query: insert\nparams: ${SECRET}`, { cause: new Error("the disk is full") }), { params: [SECRET] });
  const logged: unknown[] = [];
  const run = runTurn({
    turnId: "turn-1",
    message: "Ciao",
    store: { ...book.store, snapshot: () => Promise.reject(failed) },
    chat: book.chat,
    instructions: { account: "", book: "" },
    llm: mockLLM({ chat: { doStream: says("Ciao.") } }),
    signal: new AbortController().signal,
    log: { info() {}, warn() {}, error: (facts) => logged.push(facts) },
  });
  for await (const _ of run);
  expect(JSON.stringify(logged)).toContain("the disk is full");
  expect(JSON.stringify(logged)).not.toContain(SECRET);
});

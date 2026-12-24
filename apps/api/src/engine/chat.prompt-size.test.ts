import { expect, it } from "vitest";
import { mockLLM, says } from "../test/mock-llm.js";
import { memoryBook } from "../test/memory-book-store.js";
import { runTurn } from "./chat.js";

/**
 * Characters the chat sends on every request, whatever the book: its system
 * prompt on an empty book and its tools with their schemas. A text that
 * passes it is shortened, or the number is raised on purpose, in the same commit.
 */
const MOST = 44_250;

it("sends no more than the agreed number of fixed characters", async () => {
  const book = memoryBook();
  const llm = mockLLM({ chat: { doStream: says("Hi.") } });
  const turn = runTurn({
    turnId: "turn-1",
    message: "Hi",
    store: book.store,
    chat: book.chat,
    instructions: { account: "", book: "" },
    llm,
    signal: new AbortController().signal,
    log: { info() {}, warn() {}, error() {} },
  });
  for await (const _ of turn);

  const { prompt, tools } = llm.chat.doStreamCalls[0]!;
  const system = prompt.flatMap((m) => (m.role === "system" ? [m.content] : [])).join("");
  expect(system).not.toBe("");
  expect(tools).not.toHaveLength(0);
  expect(system.length + JSON.stringify(tools).length).toBeLessThanOrEqual(MOST);
});

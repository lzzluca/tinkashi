import { expect, it } from "vitest";
import type { AgentStreamEvent } from "@ink/shared";
import { callsCut, mockLLM, says } from "../test/mock-llm.js";
import { memoryBook } from "../test/memory-book-store.js";
import { runTurn } from "./chat.js";
import { NOT_RUN } from "./history.js";
import type { AgentLog } from "./turn.js";

const silent: AgentLog = { info() {}, warn() {}, error() {} };

// GitHub issue #401: the output cap stopped a step that was calling tools. The SDK runs none of them,
// the turn was saved with calls that have no result, and it refused that history on every later turn.
it("answers the turn after one the output cap stopped while it called tools, and tells the model they did not run", async () => {
  const book = memoryBook();
  const change = (find: string): [string, object] => ["proposeChange", { where: "instructions", find, replaceWith: "x" }];
  const llm = mockLLM({ chat: { doStream: [callsCut(change("one"), change("two")), says("Una alla volta.")] } });
  const turn = async (turnId: string, message: string) => {
    const events: AgentStreamEvent[] = [];
    const run = runTurn({
      turnId,
      message,
      store: book.store,
      chat: book.chat,
      instructions: { account: "", book: "one two" },
      llm,
      signal: new AbortController().signal,
      log: silent,
    });
    for await (const event of run) events.push(event);
    return events.map((e) => e.type);
  };

  expect(await turn("turn-1", "Traduci le note")).toEqual(["tool_call", "tool_call", "usage", "truncated", "done"]);
  expect(await turn("turn-2", "ok continuiamo")).toEqual(["text_delta", "usage", "done"]);

  const results = llm.chat.doStreamCalls[1]!.prompt.flatMap((m) => (m.role === "tool" ? m.content : []));
  expect(results.map((part) => part.type === "tool-result" && part.output)).toEqual([
    { type: "error-text", value: NOT_RUN },
    { type: "error-text", value: NOT_RUN },
  ]);
});

// GitHub issue #485: a thinking model spent the chat's 4,096 tokens on its thinking and three tool calls,
// the step was cut and none of them ran. The chat has no cap of ours, as the writer and the reviewer
// (docs/codebase/model-thinking.md): the provider's limit applies.
it("asks the chat model with no output cap of ours", async () => {
  const book = memoryBook();
  const llm = mockLLM({ chat: { doStream: says("Ciao.") } });
  const run = runTurn({
    turnId: "turn-1",
    message: "Ciao",
    store: book.store,
    chat: book.chat,
    instructions: { account: "", book: "" },
    llm,
    signal: new AbortController().signal,
    log: silent,
  });
  for await (const _ of run);
  expect(llm.chat.doStreamCalls[0]?.maxOutputTokens).toBeUndefined();
});

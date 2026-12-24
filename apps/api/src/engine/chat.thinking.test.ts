import { expect, it } from "vitest";
import { calls, mockLLM, says } from "../test/mock-llm.js";
import { memoryBook } from "../test/memory-book-store.js";
import { runTurn } from "./chat.js";

// GitHub issue #601: Claude ties a thinking block to all that came before it, and answers 400 when that changed. Between
// two turns it always has (the system prompt holds the book); within a turn it has not, and the next step needs it.
it("hands the model its thinking back within a turn, and not in the turns after", async () => {
  const signed = { anthropic: { signature: "sig" } };
  type Reply = ReturnType<typeof says>;
  const thinks = (reply: Reply): Reply => ({
    ...reply,
    stream: reply.stream.pipeThrough(
      new TransformStream({
        transform(part, out) {
          out.enqueue(part);
          if (part.type !== "stream-start") return;
          out.enqueue({ type: "reasoning-start", id: "r" });
          out.enqueue({ type: "reasoning-delta", id: "r", delta: "hm" });
          out.enqueue({ type: "reasoning-end", id: "r", providerMetadata: signed });
        },
      }),
    ),
  });
  const book = memoryBook();
  const llm = mockLLM({ chat: { doStream: [thinks(calls("readLore", {})), thinks(says("One.")), says("Two.")] } });
  for (const turnId of ["turn-1", "turn-2"]) {
    const run = runTurn({
      turnId,
      message: "Ciao",
      store: book.store,
      chat: book.chat,
      instructions: { account: "", book: "" },
      llm,
      signal: new AbortController().signal,
      log: { info() {}, warn() {}, error() {} },
    });
    for await (const _ of run);
  }
  const thinking = llm.chat.doStreamCalls.map(({ prompt }) =>
    prompt.flatMap((m) => (m.role === "assistant" ? m.content.filter((part) => part.type === "reasoning") : [])),
  );
  expect(thinking.map((parts) => parts.length)).toEqual([0, 1, 0]);
  expect(thinking[1]![0]).toMatchObject({ providerOptions: signed });
});

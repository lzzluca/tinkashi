import { randomUUID } from "node:crypto";
import { MockLanguageModelV4, simulateReadableStream } from "ai/test";
import type { LLM } from "../lib/llm.js";

// Scripts for the AI SDK's mock model: what a provider would answer, one
// entry per request, in order.

type StreamResult = Awaited<ReturnType<MockLanguageModelV4["doStream"]>>;
type GenerateResult = Awaited<ReturnType<MockLanguageModelV4["doGenerate"]>>;
type Part = StreamResult["stream"] extends ReadableStream<infer P> ? P : never;

const usage = {
  inputTokens: { total: 10, noCache: 6, cacheRead: 4, cacheWrite: undefined },
  outputTokens: { total: 5, text: 5, reasoning: undefined },
};

const stream = (parts: Part[], finish: "stop" | "tool-calls" | "length"): StreamResult => ({
  stream: simulateReadableStream({
    chunks: [
      { type: "stream-start", warnings: [] },
      ...parts,
      { type: "finish", finishReason: { unified: finish, raw: undefined }, usage },
    ],
  }),
});

/** A streamed reply of plain text; `finish` is "length" for one the output cap stopped. */
export const says = (text: string, finish: "stop" | "length" = "stop"): StreamResult =>
  stream(
    [
      { type: "text-start", id: "t" },
      { type: "text-delta", id: "t", delta: text },
      { type: "text-end", id: "t" },
    ],
    finish,
  );

const toolCalls = (each: [toolName: string, input: object][]): Part[] =>
  each.map(([toolName, input]) => ({ type: "tool-call", toolCallId: randomUUID(), toolName, input: JSON.stringify(input) }));

/** A streamed step that calls several tools at once, each a `[toolName, input]`. */
export const callsTogether = (...each: [toolName: string, input: object][]): StreamResult => stream(toolCalls(each), "tool-calls");

/** The same step stopped by the output cap: the SDK runs none of its calls. */
export const callsCut = (...each: [toolName: string, input: object][]): StreamResult => stream(toolCalls(each), "length");

/** A streamed step that calls one tool. */
export const calls = (toolName: string, input: object): StreamResult => callsTogether([toolName, input]);

/** A scene's id as the chat reads it in its listing, and writes it in a tool call. */
export const handle = (scene: { id: string }): string => scene.id.slice(0, 8);

/** A one-shot (non-streamed) reply of plain text. */
export const generates = (text: string, finish: "stop" | "length" = "stop"): GenerateResult => ({
  content: [{ type: "text", text }],
  finishReason: { unified: finish, raw: undefined },
  usage,
  warnings: [],
});

/** An LLM whose chat and writer answer from the scripts given. */
export function mockLLM(
  script: { chat?: ConstructorParameters<typeof MockLanguageModelV4>[0]; writer?: ConstructorParameters<typeof MockLanguageModelV4>[0] } = {},
): LLM & { chat: MockLanguageModelV4; writer: MockLanguageModelV4 } {
  return {
    chat: new MockLanguageModelV4(script.chat),
    writer: new MockLanguageModelV4(script.writer),
    contextTokens: 100_000,
    name: "mock",
    writerName: "mock",
    redact: (text) => text,
  };
}

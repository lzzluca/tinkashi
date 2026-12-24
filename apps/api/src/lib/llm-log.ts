import { wrapLanguageModel, type LanguageModel, type LanguageModelMiddleware } from "ai";
import { tapStream, type StreamOptions, type StreamResult, type Usage } from "./llm-stream.js";

// ============================================================
// The log of LLM calls hangs here: one middleware around a model reports
// every request made through it — what was sent, what came back, tokens and
// time — to a `record` function. Callers of the model log nothing by hand.
//
// The middleware sees the request's prompt and the provider's answer, never
// the HTTP layer: the API key is not in what it reports.
// ============================================================

/** A model as the providers build it: an object, not a registry id. */
export type Model = Exclude<LanguageModel, string>;

/** One request to a provider, as sent and as answered. */
export interface LLMCall {
  provider: string;
  model: string;
  system: string;
  /** The request's messages as the provider received them, the system prompt aside. */
  messages: unknown[];
  responseText: string;
  toolCalls: { toolName: string; input: string }[];
  inputTokens: number | null;
  /** Of the input, what the provider read from its prompt cache; null when it reports none. */
  cachedInputTokens: number | null;
  outputTokens: number | null;
  durationMs: number;
  /** Why the call failed, or "stopped"; what had arrived until then is kept. */
  error: string | null;
}

/** Saves a call. It must not throw: a log that cannot be written is no reason to fail the call. */
export type RecordCall = (call: LLMCall) => Promise<void>;

type CallOptions = StreamOptions["params"];

type Answer = { responseText: string; toolCalls: LLMCall["toolCalls"]; usage: Usage | undefined };

/** What is known of a call before the provider answers, and the clock. Reports the call once, however it ends. */
function started(model: StreamOptions["model"], params: CallOptions, record: RecordCall) {
  const at = performance.now();
  const sent = {
    provider: model.provider,
    model: model.modelId,
    system: params.prompt.flatMap((m) => (m.role === "system" ? [m.content] : [])).join("\n\n"),
    messages: params.prompt.filter((m) => m.role !== "system"),
  };
  let reported = false;
  return async (answer: Answer, failure?: { error: unknown }): Promise<void> => {
    if (reported) return;
    reported = true;
    await record({
      ...sent,
      responseText: answer.responseText,
      toolCalls: answer.toolCalls,
      inputTokens: answer.usage?.inputTokens.total ?? null,
      cachedInputTokens: answer.usage?.inputTokens.cacheRead ?? null,
      outputTokens: answer.usage?.outputTokens.total ?? null,
      durationMs: Math.round(performance.now() - at),
      error: !failure
        ? null
        : params.abortSignal?.aborted
          ? "stopped"
          : failure.error instanceof Error
            ? failure.error.message
            : String(failure.error),
    });
  };
}

const nothing = (): Answer => ({ responseText: "", toolCalls: [], usage: undefined });

/** The model, with every call made through it reported to `record` once it has ended: answered, failed or stopped. */
export function withCallLog(model: Model, record: RecordCall): Model {
  const middleware: LanguageModelMiddleware = {
    wrapGenerate: async ({ doGenerate, params, model }) => {
      const ended = started(model, params, record);
      try {
        const result = await doGenerate();
        await ended({
          responseText: result.content.flatMap((part) => (part.type === "text" ? [part.text] : [])).join(""),
          toolCalls: result.content.flatMap((part) =>
            part.type === "tool-call" ? [{ toolName: part.toolName, input: part.input }] : [],
          ),
          usage: result.usage,
        });
        return result;
      } catch (error) {
        await ended(nothing(), { error });
        throw error;
      }
    },

    wrapStream: async ({ doStream, params, model }) => {
      const ended = started(model, params, record);
      const answer = nothing();
      let result: StreamResult;
      try {
        result = await doStream();
      } catch (error) {
        await ended(answer, { error });
        throw error;
      }
      // A failure the provider reported inside the stream, which then ends as any other.
      let failure: { error: unknown } | undefined;
      const stream = tapStream(
        result.stream,
        (part) => {
          if (part.type === "text-delta") answer.responseText += part.delta;
          else if (part.type === "tool-call") answer.toolCalls.push({ toolName: part.toolName, input: part.input });
          else if (part.type === "finish") answer.usage = part.usage;
          else if (part.type === "error") failure = { error: part.error };
        },
        (broken) => ended(answer, broken ?? failure),
      );
      return { ...result, stream };
    },
  };
  return wrapLanguageModel({ model, middleware });
}

import { wrapLanguageModel, type LanguageModelMiddleware } from "ai";
import { AppError } from "./errors.js";
import type { Model } from "./llm-log.js";
import { tapStream, type StreamResult, type Usage } from "./llm-stream.js";

// ============================================================
// A budget hangs here: one middleware around a model asks a gate for leave
// before every request made through it, and tells the gate what the request
// used once it has ended. The gate decides and counts; this file knows
// neither whose budget it is nor where the count is kept.
//
// Usage is known only after a provider answers, so a call is also sent with
// a cap on its output tokens, which the provider enforces: one call cannot
// spend more than its prompt plus the cap.
// ============================================================

/** Nothing is left: the call was not made. The message is Ink's, for the user. */
export class BudgetEndedError extends AppError {
  constructor(message: string) {
    super(402, message);
    this.name = "BudgetEndedError";
  }
}

/** Tells the gate what a call used, once, when it has ended. */
export type LeaveBudget = (tokens: number) => Promise<void>;

export interface BudgetGate {
  /** Lets one call in, or throws a `BudgetEndedError`. It may wait for other calls to end. */
  enter(): Promise<LeaveBudget>;
}

/**
 * Tokens for text whose count no provider reported, on the high side: three
 * characters a token, where English runs at four.
 */
export const estimateTokens = (characters: number): number => Math.ceil(characters / 3);

/** What a call used: what the provider reported, or an estimate from the text sent and received. */
function tokensUsed(usage: Usage | undefined, sent: () => number, received: number): number {
  const input = usage?.inputTokens.total;
  const output = usage?.outputTokens.total;
  return input === undefined || output === undefined ? estimateTokens(sent() + received) : input + output;
}

/**
 * The model, with every call let in by `gate` first, capped at
 * `maxOutputTokens` when one is given, and reported to the gate when it ends. A call the
 * provider refused is charged nothing; one that was stopped, or whose stream
 * broke before its usage arrived, is charged an estimate — the provider
 * bills what it had read and written, and stopping must not be free.
 */
export function withBudget(model: Model, gate: BudgetGate, maxOutputTokens?: number): Model {
  const middleware: LanguageModelMiddleware = {
    transformParams: async ({ params }) =>
      maxOutputTokens === undefined
        ? params
        : { ...params, maxOutputTokens: Math.min(params.maxOutputTokens ?? maxOutputTokens, maxOutputTokens) },

    wrapGenerate: async ({ doGenerate, params }) => {
      const leave = await gate.enter();
      // Measured only if needed: the provider usually reports what the call used.
      const sent = (): number => JSON.stringify(params.prompt).length;
      let result: Awaited<ReturnType<typeof doGenerate>>;
      try {
        result = await doGenerate();
      } catch (error) {
        await leave(params.abortSignal?.aborted ? estimateTokens(sent()) : 0);
        throw error;
      }
      await leave(tokensUsed(result.usage, sent, JSON.stringify(result.content).length));
      return result;
    },

    wrapStream: async ({ doStream, params }) => {
      const leave = await gate.enter();
      // Measured only if needed: the provider usually reports what the call used.
      const sent = (): number => JSON.stringify(params.prompt).length;
      let result: StreamResult;
      try {
        result = await doStream();
      } catch (error) {
        await leave(params.abortSignal?.aborted ? estimateTokens(sent()) : 0);
        throw error;
      }
      let received = 0;
      let usage: Usage | undefined;
      const stream = tapStream(
        result.stream,
        (part) => {
          if (part.type === "text-delta" || part.type === "reasoning-delta") received += part.delta.length;
          else if (part.type === "tool-call") received += part.input.length;
          else if (part.type === "finish") usage = part.usage;
        },
        () => leave(tokensUsed(usage, sent, received)),
      );
      return { ...result, stream };
    },
  };
  return wrapLanguageModel({ model, middleware });
}

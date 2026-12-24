import { withCallLog, type LLMCall, type Model } from "../lib/llm-log.js";
import type { AgentLog, TurnLLM } from "./turn.js";

/**
 * What a turn needs from its provider, as one value built per request and
 * passed in: the chat routes and converses, the writer produces narrative.
 * On the env's Anthropic both roles share one model.
 */
export interface LLM {
  chat: Model;
  writer: Model;
  /** Tokens the model is served with (see `config.llm.contextTokens`). */
  contextTokens: number;
  /** The chat model's name, shown next to Ink. */
  name: string;
  /** The writer model's name: the chat's when one model does both. */
  writerName: string;
  /** A text with the provider's key cut out of it: a provider may echo the key in an error. The key itself is in no field. */
  redact: (text: string) => string;
}

// No cap of ours on a writer's or a reviewer's output: a model that thinks pays its thinking from the same
// cap as its text, and ours cut the answer (docs/codebase/model-thinking.md). The provider's limit applies.

/** Writer calls in flight at once, when a tool call edits several scenes. */
export const WRITER_CONCURRENCY = 4;

/** Who is speaking to the provider: the reviewer and the summary run on the writer's model. */
export const CALL_ROLES = ["chat", "writer", "reviewer", "summary"] as const;
export type CallRole = (typeof CALL_ROLES)[number];

/** Saves one model call of the turn. The key is already cut from `call.error`. */
export type RecordTurnCall = (role: CallRole, call: LLMCall) => Promise<void>;

/**
 * The turn's models, one per role, each reporting its calls to `recordCall`.
 * The reviewer and the summary run on the writer's model: the role is the
 * slot the caller reads, so nobody logs by hand. With no `recordCall` the
 * models are as they came.
 *
 * A provider may echo the key in its error ("invalid key sk-…"): it is cut
 * from the error here, before `recordCall` sees it, so that no host can
 * forget. A call that cannot be recorded is reported on the log and the turn
 * goes on.
 */
export function withRoles(llm: LLM, recordCall: RecordTurnCall | undefined, log: AgentLog): TurnLLM {
  const logged = (model: Model, role: CallRole): Model =>
    recordCall === undefined
      ? model
      : withCallLog(model, async (call) => {
          try {
            await recordCall(role, { ...call, error: call.error === null ? null : llm.redact(call.error) });
          } catch (err) {
            log.error({ err, role }, "llm call not logged");
          }
        });
  return {
    ...llm,
    chat: logged(llm.chat, "chat"),
    writer: logged(llm.writer, "writer"),
    reviewer: logged(llm.writer, "reviewer"),
    summary: logged(llm.writer, "summary"),
  };
}

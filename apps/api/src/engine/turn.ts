import type { ModelMessage } from "ai";
import type { AgentStreamEvent } from "@ink/shared";
import type { Model } from "../lib/llm-log.js";
import type { UserInstructions } from "./instructions.js";
import type { LLM } from "./llm.js";
import type { BookStore } from "./ports.js";

export type Emit = (event: AgentStreamEvent) => void;

/** Logger surface the turn needs, so it stays free of HTTP types. */
export interface AgentLog {
  info(details: object, message: string): void;
  warn(details: object, message: string): void;
  error(details: object, message: string): void;
}

/** Token counts of one turn, the chat's and every sub-agent call's together. */
export class TurnUsage {
  inputTokens = 0;
  outputTokens = 0;
  /** The largest single request: what the context window must hold. */
  peakInputTokens = 0;
  /** Scenes a tool was asked to write and did not, the budget having ended first. */
  scenesLeftOut = 0;
  /** Answers of the writer or the reviewer that the output cap stopped: the user is told at the end of the turn. */
  cutAnswers = 0;
  add(usage: { inputTokens?: number; outputTokens?: number }): void {
    this.inputTokens += usage.inputTokens ?? 0;
    this.outputTokens += usage.outputTokens ?? 0;
    this.peakInputTokens = Math.max(this.peakInputTokens, usage.inputTokens ?? 0);
  }
}

/** What the user reads, after the reply, when an answer of the turn was stopped by the output cap. */
export const CUT_LINE = "The text was cut: it was too long for one answer. Ask me to continue, or for a shorter piece.";

/**
 * The LLM as a turn uses it: every model saves its calls to the log, and the
 * two jobs that share the writer's model have a slot of their own, so the
 * log says who was speaking.
 */
export interface TurnLLM extends LLM {
  reviewer: Model;
  summary: Model;
}

/**
 * Everything one agent turn carries, built once by `runTurn` and handed to
 * every tool and sub-agent call: a new per-turn dependency is a field here.
 */
export interface Turn {
  /** The book, as the host bound it. */
  store: BookStore;
  /** The chat so far, this turn's user message included. */
  history: ModelMessage[];
  usage: TurnUsage;
  /** Aborted by an explicit Stop. */
  signal: AbortSignal;
  /** Puts an event in the user's stream. */
  emit: Emit;
  /** Writes a model call's failure to the server's log, without the key or the request. Never the console. */
  failed: (error: unknown) => void;
  llm: TurnLLM;
  /** The user's own instructions, for the writer, the reviewer and the chat (which reads them so that its briefs do not go against them). */
  instructions: UserInstructions;
  /** Ids of the notes `readNotes` read in this turn. */
  notesRead: Set<string>;
}

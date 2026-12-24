import { APICallError, isStepCount, streamText, type ModelMessage } from "ai";
import {
  FRAMEWORKS,
  beatLabels,
  type AgentStreamEvent,
  type Framework,
  type Scene,
  type SceneStatus,
} from "@ink/shared";
import { AppError } from "../lib/errors.js";
import { BudgetEndedError } from "../lib/llm-budget.js";
import { wordCount } from "../lib/words.js";
import { CUT_LINE, TurnUsage, type AgentLog, type Turn } from "./turn.js";
import { CHAT_INSTRUCTIONS_PROMPT, withInstructions, type UserInstructions } from "./instructions.js";
import { agentSystemPrompt, createAgentTools } from "./agent.tools.js";
import { summarizeScenes } from "./writer.js";
import {
  charactersSection,
  notesIndex,
  plotSection,
  isProse,
  sceneIndex,
  type BookSnapshot,
} from "./book-snapshot.js";
import { goneSince, withDecisions, withMissingResults, withoutReasoning, withoutSceneText } from "./history.js";
import { toProposal } from "./transcript.js";
import { withRoles, type LLM, type RecordTurnCall } from "./llm.js";
import type { BookStore, ChatHistory } from "./ports.js";

const MAX_STEPS = 5;

/** Share of the context window above which a turn is reported as at risk. */
const CONTEXT_WARN_RATIO = 0.8;

// ------------------------------------------------------------
// Conversation history: what the chat's port holds, as the model gets it back
// ------------------------------------------------------------
const MAX_HISTORY_MESSAGES = 40;
/** Turns read back for the history; the message cap trims within them. */
const MAX_HISTORY_TURNS = 20;

async function loadHistory(chat: ChatHistory): Promise<ModelMessage[]> {
  const history = withMissingResults(withoutReasoning(withoutSceneText(withDecisions(await chat.recentTurns(MAX_HISTORY_TURNS)))));
  trimHistory(history);
  return history;
}

/**
 * Drops the oldest turns beyond the cap. Cuts only at a user message so a
 * tool call is never separated from its tool result.
 */
function trimHistory(history: ModelMessage[]): void {
  while (history.length > MAX_HISTORY_MESSAGES) {
    const nextUser = history.findIndex((m, i) => i > 0 && m.role === "user");
    history.splice(0, nextUser === -1 ? history.length : nextUser);
  }
}

/**
 * The framework's beats for the prompt, in order and without their percentage
 * ranges: the ranges place a scene on the UI timeline, and a model given them
 * labels scenes by position — which is exactly what the review must not do.
 */
function formatBeats(framework: Framework): string {
  return beatLabels(framework).join(", ");
}

/** Once any accepted scene is prose, the prompt lists scenes as an index. */
export function hasProse(scenes: { content: string; status: SceneStatus }[]): boolean {
  return scenes.some((s) => s.status === "accepted" && isProse(s.content));
}

/** Prose scenes without a summary get one, saved, so the index says what happens in them. */
async function withSummaries(turn: Turn, scenes: Scene[]): Promise<Scene[]> {
  const prose = scenes.filter((s) => !s.summary && isProse(s.content));
  if (prose.length === 0) return scenes;
  const summarized = new Map((await summarizeScenes(turn, prose)).map((s) => [s.id, s]));
  return scenes.map((s) => summarized.get(s.id) ?? s);
}

/** What happens in a scene, and how long it is: the summary, or the first two lines without one. */
function excerpt(s: { content: string; summary: string | null }): string {
  const trimmed = s.content.trim();
  if (!trimmed) return "(empty)";
  const words = wordCount(trimmed);
  if (s.summary) return `${s.summary} (${words} words)`;
  const lines = trimmed.split("\n").filter((l) => l.trim());
  const head = lines.slice(0, 2).join(" ").slice(0, 240);
  return `${head}${trimmed.length > head.length ? "…" : ""} (${words} words)`;
}

/** The snapshot the chat reads: prose that reached the book without a summary gets one here, once. */
async function loadChatBook(turn: Turn): Promise<BookSnapshot> {
  const book = await turn.store.snapshot();
  return hasProse(book.scenes) ? { ...book, scenes: await withSummaries(turn, book.scenes) } : book;
}

/** The book as the chat reads it, in its system prompt. */
export function formatBookContext(book: BookSnapshot): string {
  const beats = formatBeats(book.framework);
  const available = FRAMEWORKS.filter((f) => f !== "none").join(", ");
  // Whole scenes until the book has prose; then an index — title, labels,
  // the first lines — and readScene for the rest, so the prompt grows with
  // the number of scenes and not with their length (docs/product/agent.md).
  const indexed = hasProse(book.scenes);

  return [
    plotSection(book),
    `## Framework\n${book.framework}\n` +
      (beats ? `Beats: ${beats}` : `(No framework selected. Available: ${available})`),
    charactersSection(book, { ids: true }),
    book.scenes.length > 0
      ? `## Scenes${indexed ? " (an index: the first lines of each — readScene with the id in brackets gives the whole text)" : ""}\n` +
        sceneIndex(book, (s) => `\n   ${indexed ? excerpt(s) : s.content.trim() || "(empty)"}`, { ids: true })
      : "",
    notesIndex(book),
  ]
    .filter(Boolean)
    .join("\n\n");
}

type UsageEvent = Extract<AgentStreamEvent, { type: "usage" }>;

/**
 * What the turn cost: the sum over its steps is the bill, the largest single
 * request is what the context window must hold. A request close to the
 * window is logged as a warning, before the provider refuses a longer one.
 */
function reportUsage(
  log: AgentLog,
  total: { inputTokens?: number; outputTokens?: number },
  steps: { usage: { inputTokens?: number } }[],
  subAgents: TurnUsage,
  contextTokens: number,
): UsageEvent {
  const usage: UsageEvent = {
    type: "usage",
    inputTokens: (total.inputTokens ?? 0) + subAgents.inputTokens,
    outputTokens: (total.outputTokens ?? 0) + subAgents.outputTokens,
    peakInputTokens: Math.max(subAgents.peakInputTokens, ...steps.map((s) => s.usage.inputTokens ?? 0)),
    contextTokens,
  };
  if (usage.peakInputTokens >= usage.contextTokens * CONTEXT_WARN_RATIO) {
    log.warn(usage, "agent prompt close to the context window: older tokens may be dropped");
  } else {
    log.info(usage, "agent turn finished");
  }
  return usage;
}

/**
 * An async queue: producers push, one consumer iterates until `close`.
 * `fail` ends the iteration with the error.
 */
class EventQueue implements AsyncIterable<AgentStreamEvent> {
  private items: AgentStreamEvent[] = [];
  private done = false;
  private error: unknown;
  private wake: (() => void) | null = null;

  push(event: AgentStreamEvent): void {
    this.items.push(event);
    this.wake?.();
  }
  close(): void {
    this.done = true;
    this.wake?.();
  }
  fail(err: unknown): void {
    this.error = err;
    this.close();
  }
  async *[Symbol.asyncIterator](): AsyncIterator<AgentStreamEvent> {
    for (;;) {
      if (this.items.length > 0) {
        yield this.items.shift()!;
        continue;
      }
      if (this.done) {
        if (this.error !== undefined) throw this.error;
        return;
      }
      await new Promise<void>((resolve) => (this.wake = resolve));
      this.wake = null;
    }
  }
}

/**
 * What the user reads of a failure: our own errors say what they mean; anything else
 * (the provider's 4xx, a network error) may carry the endpoint, the model or the request,
 * so it is logged and the user gets one line.
 */
function shownMessage(err: unknown, log: AgentLog, redact: LLM["redact"]): string {
  if (err instanceof AppError) return err.message;
  log.error({ failure: failureForLog(err, redact) }, "agent turn failed");
  return "the model did not answer";
}

/**
 * What the server's log keeps of a failure: what failed and why, with the
 * user's key cut out of every text a provider may echo it in. The request
 * (the book) and the response headers an API error carries are left out: the
 * request is in the call log already.
 */
function failureForLog(err: unknown, cut: LLM["redact"]): object {
  if (!(err instanceof Error)) return { message: cut(String(err)) };
  // A host's store may throw a failed query whose message and stack hold its parameters, the book's text: only its cause is kept.
  if ("params" in err) return { name: err.name, cause: cut(err.cause instanceof Error ? err.cause.message : "unknown") };
  return {
    name: err.name,
    message: cut(err.message),
    stack: cut(err.stack ?? ""),
    ...(APICallError.isInstance(err)
      ? { statusCode: err.statusCode, url: cut(err.url), responseBody: cut(err.responseBody ?? "") }
      : {}),
    ...(err.cause === undefined ? {} : { cause: cut(err.cause instanceof Error ? err.cause.message : String(err.cause)) }),
  };
}

/** What Ink says of the scenes a turn did not get to write. */
function leftOutLine(scenes: number): string {
  if (scenes === 0) return "";
  return (
    `I stopped in the middle: ${scenes} ${scenes === 1 ? "scene was" : "scenes were"} not written. ` +
    "What I wrote before is in the timeline, as proposals.\n\n"
  );
}

/** What the engine is given to run one turn: the host binds the book, the chat and the signal. */
export interface TurnInput {
  /** The id the turn is saved under and `done` carries. The host makes it, so that its call log can name it. */
  turnId: string;
  message: string;
  store: BookStore;
  chat: ChatHistory;
  instructions: UserInstructions;
  llm: LLM;
  /** Aborted by the host on an explicit Stop. */
  signal: AbortSignal;
  log: AgentLog;
  recordCall?: RecordTurnCall;
}

/**
 * Main agent turn. The AI SDK runs the tool loop (up to MAX_STEPS); this
 * maps its stream to AgentStreamEvents. The host must have checked that
 * the user owns the book the store and the chat are bound to.
 */
export async function* runTurn({
  turnId,
  message,
  store,
  chat,
  instructions,
  llm,
  signal,
  log,
  recordCall,
}: TurnInput): AsyncGenerator<AgentStreamEvent> {
  const turnUsage = new TurnUsage();

  try {
    const history = await loadHistory(chat);
    const userTurn: ModelMessage = { role: "user", content: message };
    // Tools (the writer, streaming a scene) put events in the same stream as
    // the model's own: everything goes through one queue, in arrival order.
    const queue = new EventQueue();
    const turn: Turn = {
      store,
      history: [...history, userTurn],
      usage: turnUsage,
      signal,
      emit: (event) => queue.push(event),
      failed: (error) => void shownMessage(error, log, llm.redact),
      llm: withRoles(llm, recordCall, log),
      instructions,
      notesRead: new Set(),
    };
    // Book context is rebuilt every turn and never stored in the history.
    const book = await loadChatBook(turn);
    const bookContext = formatBookContext(book);
    // What the user deleted since the cards of earlier turns, said next to their message: not saved.
    const gone = goneSince(history, book);
    const asked: ModelMessage =
      gone.length === 0
        ? userTurn
        : { role: "user", content: [{ type: "text", text: message }, { type: "text", text: `(Since those messages, the user deleted from the book: ${gone.join(", ")}.)` }] };

    const result = streamText({
      model: turn.llm.chat,
      system: `${withInstructions(agentSystemPrompt({ chatModel: llm.name, writerModel: llm.writerName }), turn.instructions, CHAT_INSTRUCTIONS_PROMPT)}\n\n# The user's novel\n\n${bookContext}`,
      messages: [...history, asked],
      tools: createAgentTools(turn),
      stopWhen: isStepCount(MAX_STEPS),
      // No output cap of ours: a model that thinks pays its thinking from it, and at 4,096 a step
      // with three tool calls was cut and ran none (issue #485; docs/codebase/model-thinking.md).
      // The provider's limit applies; a cut is still possible and is reported (`truncated`).
      abortSignal: signal,
      // Not the SDK's default, which prints the raw error (the key, the book) on the console:
      // the failure is thrown from the stream below and logged where the turn ends.
      onError: () => {},
    });

    // Tool calls whose input the tool's schema refused: nothing ran, the SDK tells the
    // model (`sceneNumbers` for `sceneIds`), and it calls again. Not the user's to read.
    const invalidCalls = new Set<string>();
    void (async () => {
      try {
        for await (const part of result.fullStream) {
          switch (part.type) {
            case "text-delta":
              queue.push({ type: "text_delta", text: part.text });
              break;
            case "tool-call":
              if (part.invalid) invalidCalls.add(part.toolCallId);
              queue.push({ type: "tool_call", toolName: part.toolName });
              break;
            case "tool-result": {
              // Card tools save nothing: they hand back a card for the user.
              const proposal = toProposal(part.output);
              if (proposal) queue.push({ type: "proposal", id: part.toolCallId, proposal });
              break;
            }
            case "tool-error":
              // The model's next step is refused in turn, and the turn ends on Ink's line about it.
              if (part.error instanceof BudgetEndedError) break;
              if (invalidCalls.has(part.toolCallId)) {
                log.warn({ toolName: part.toolName }, "the chat called a tool with an invalid input");
                break;
              }
              // The SDK also reports the failure to the model, which continues.
              queue.push({ type: "error", message: `${part.toolName} failed: ${shownMessage(part.error, log, llm.redact)}` });
              break;
            case "error":
              throw part.error;
          }
        }
        queue.close();
      } catch (err) {
        queue.fail(err);
      }
    })();

    for await (const event of queue) yield event;
    if (turnUsage.cutAnswers > 0) yield { type: "text_delta", text: `\n\n${CUT_LINE}` };

    // Only completed turns enter the history. A truncated reply stays in it:
    // the user sees where it stopped and can ask the agent to go on.
    const usage = reportUsage(log, await result.usage, await result.steps, turn.usage, llm.contextTokens);
    const truncated = (await result.finishReason) === "length";
    await chat.save({
      id: turnId,
      messages: [userTurn, ...(await result.responseMessages)],
      usage,
      truncated,
    });
    yield usage;

    if (truncated) {
      log.warn({}, "agent reply hit the provider's output limit");
      yield { type: "truncated" };
    }
    yield { type: "done", turnId };
  } catch (err) {
    if (signal.aborted) return;
    if (err instanceof BudgetEndedError) {
      // Not a failure: the budget the turn ran on ended, and Ink says so. What
      // the writer had finished is in the timeline; the turn is not saved.
      yield { type: "text_delta", text: `\n\n${leftOutLine(turnUsage.scenesLeftOut)}${err.message}` };
      return;
    }
    yield { type: "error", message: shownMessage(err, log, llm.redact) };
  }
}

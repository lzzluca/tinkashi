import { eq } from "drizzle-orm";
import type { AgentStreamEvent } from "@ink/shared";
import { db } from "../../db/index.js";
import { novelMeta, user } from "../../db/schema.js";
import { recordCallFor } from "./call-log.js";
import { runTurn } from "../../engine/chat.js";
import { openBookStore, watchBookStore } from "./book-store.js";
import { chatHistoryFor } from "./chat-history.js";
import type { UserInstructions } from "../../engine/instructions.js";
import type { LLM } from "../../engine/llm.js";
import type { AgentLog } from "../../engine/turn.js";
import type { RunningTurns } from "../../lib/shutdown.js";
import { reportSlow } from "../../lib/slow.js";

export { clearHistory, decideProposal, listTranscript } from "./chat-history.js";
export type { AgentLog } from "../../engine/turn.js";

/** Both texts as they stand now. The caller must have checked that the user owns the book. */
export async function loadInstructions(userId: string, bookId: string): Promise<UserInstructions> {
  const [[account], [meta]] = await Promise.all([
    db.select({ instructions: user.instructions }).from(user).where(eq(user.id, userId)).limit(1),
    db.select({ instructions: novelMeta.instructions }).from(novelMeta).where(eq(novelMeta.bookId, bookId)).limit(1),
  ]);
  return { account: account?.instructions ?? "", book: meta?.instructions ?? "" };
}

/**
 * The turn running for a user on a book, so an explicit Stop can abort it.
 * A dropped connection does not: Stop and a closed tab are the same event
 * on the wire, and the writer's work must survive the second one.
 */
const runningTurns = new Map<string, AbortController>();

/** Whether a turn of this user is running on this book: Ink may be writing into a proposal. */
export function turnRunning(userId: string, bookId: string): boolean {
  return runningTurns.has(`${userId}:${bookId}`);
}

/** Aborts the turn running for this user on this book, if any. */
export function stopTurn(userId: string, bookId: string): boolean {
  const controller = runningTurns.get(`${userId}:${bookId}`);
  controller?.abort();
  return controller !== undefined;
}

/** Every turn running in this process, for the API's closing: counted, and stopped as by Stop. */
export const turnsRunning: RunningTurns = {
  running: () => runningTurns.size,
  stopAll: () => {
    for (const controller of runningTurns.values()) controller.abort();
  },
};

/**
 * A turn of the chat on a book of this API: opens what the engine is handed
 * (the book's store, its chat, the user's instructions, the call log) and
 * runs the turn. The store checks that the user owns the book.
 */
export async function* agentChat(
  userMessage: string,
  bookId: string,
  userId: string,
  log: AgentLog,
  llm: LLM,
): AsyncGenerator<AgentStreamEvent> {
  const started = performance.now();
  const { store, report } = watchBookStore(await openBookStore(userId, bookId), log, bookId);
  const chat = chatHistoryFor(bookId);
  const instructions = await loadInstructions(userId, bookId);
  reportSlow(log, "turn start", performance.now() - started, { bookId });

  const key = `${userId}:${bookId}`;
  runningTurns.get(key)?.abort();
  const controller = new AbortController();
  runningTurns.set(key, controller);
  // Known from the start: the log of the turn's LLM calls carries it, saved or not.
  const turnId = crypto.randomUUID();

  try {
    yield* runTurn({
      turnId,
      message: userMessage,
      store,
      chat,
      instructions,
      llm,
      signal: controller.signal,
      log,
      recordCall: recordCallFor({ userId, bookId, turnId }),
    });
  } finally {
    if (runningTurns.get(key) === controller) runningTurns.delete(key);
    report();
  }
}

/** One line of Ink's as a turn's whole stream: what the user reads when no turn runs. */
export async function* says(text: string): AsyncGenerator<AgentStreamEvent> {
  yield { type: "text_delta", text };
}

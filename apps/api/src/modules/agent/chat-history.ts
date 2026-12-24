import { and, desc, eq, sql } from "drizzle-orm";
import type { ChatTurn, CardDecision } from "@ink/shared";
import { db } from "../../db/index.js";
import { chatTurn } from "../../db/schema.js";
import { Errors } from "../../lib/errors.js";
import type { ChatHistory } from "../../engine/ports.js";
import { toChatTurn } from "../../engine/transcript.js";

// ------------------------------------------------------------
// The chat of a book: `chat_turn` rows, one per completed turn. Every query
// on the table is here. The caller must have checked that the user owns the book.
// ------------------------------------------------------------

/** The chat of one book, as a turn reads and saves it. */
export function chatHistoryFor(bookId: string): ChatHistory {
  return {
    recentTurns: async (turns) => {
      const rows = await db
        .select({ messages: chatTurn.messages, decisions: chatTurn.decisions })
        .from(chatTurn)
        .where(eq(chatTurn.bookId, bookId))
        .orderBy(desc(chatTurn.createdAt))
        .limit(turns);
      return rows.reverse();
    },
    save: async (turn) => {
      await db.insert(chatTurn).values({ ...turn, bookId });
    },
  };
}

/** The chat as the user reads it back, oldest first. */
export async function listTranscript(bookId: string): Promise<ChatTurn[]> {
  const turns = await db
    .select()
    .from(chatTurn)
    .where(eq(chatTurn.bookId, bookId))
    .orderBy(chatTurn.createdAt);
  return turns.map(toChatTurn);
}

/** Records what the user did with a card, so the chat read back shows it. */
export async function decideProposal(
  bookId: string,
  turnId: string,
  proposalId: string,
  state: CardDecision,
): Promise<void> {
  const [updated] = await db
    .update(chatTurn)
    .set({ decisions: sql`${chatTurn.decisions} || ${JSON.stringify({ [proposalId]: state })}::jsonb` })
    .where(and(eq(chatTurn.id, turnId), eq(chatTurn.bookId, bookId)))
    .returning({ id: chatTurn.id });
  if (!updated) throw Errors.notFound("Turn not found");
}

/** Forgets the book's chat: the next turn starts from nothing. */
export async function clearHistory(bookId: string): Promise<void> {
  await db.delete(chatTurn).where(eq(chatTurn.bookId, bookId));
}

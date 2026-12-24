import { lt } from "drizzle-orm";
import { db } from "../../db/index.js";
import { llmCall } from "../../db/schema.js";
import { DAY_MS } from "../../lib/time.js";
import type { RecordTurnCall } from "../../engine/llm.js";

/**
 * Saves the calls of one turn to `llm_call`, under the turn. A role the
 * engine has and the `llm_role` enum lacks does not compile here.
 */
export const recordCallFor =
  (turn: { userId: string; bookId: string; turnId: string }): RecordTurnCall =>
  async (role, call) => {
    await db.insert(llmCall).values({ id: crypto.randomUUID(), ...turn, role, ...call });
  };

/** How long a call stays in the log. */
const RETENTION_DAYS = 30;

/** Deletes the calls older than the retention, as of `now`. */
export async function pruneCallLog(now: Date): Promise<void> {
  const cutoff = new Date(now.getTime() - RETENTION_DAYS * DAY_MS);
  await db.delete(llmCall).where(lt(llmCall.createdAt, cutoff.toISOString()));
}

import { randomUUID } from "node:crypto";
import { inArray } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { db } from "../../db/index.js";
import { llmCall } from "../../db/schema.js";
import { newUserWithBook } from "../../test/book.js";
import { pruneCallLog } from "./call-log.js";

const DAY = 24 * 60 * 60 * 1000;

describe("the log of LLM calls", () => {
  it("drops the rows older than 30 days and keeps the others", async () => {
    const book = await newUserWithBook();
    const now = new Date("2026-11-13T12:00:00Z");
    const row = (daysOld: number): typeof llmCall.$inferInsert => ({
      id: randomUUID(),
      ...book,
      turnId: randomUUID(),
      role: "chat",
      provider: "p",
      model: "m",
      system: "",
      messages: [],
      responseText: "",
      toolCalls: [],
      durationMs: 1,
      createdAt: new Date(now.getTime() - daysOld * DAY).toISOString(),
    });
    const [old, recent] = [row(31), row(29)];
    await db.insert(llmCall).values([old, recent]);

    await pruneCallLog(now);

    const left = await db.select({ id: llmCall.id }).from(llmCall).where(inArray(llmCall.id, [old.id, recent.id]));
    expect(left).toEqual([{ id: recent.id }]);
  });
});

// Writes the log of LLM calls as one static HTML file, for the owner to read.
//
//   pnpm --filter @ink/api log:page <out.html> [--user <email>] [--day YYYY-MM-DD]
//
// WHICH DATABASE: the one DATABASE_URL names — read from `apps/api/.env` of the
// checkout it runs in, or from the environment. Run from the development
// checkout it reads the development database; to read the public instance,
// run it in the public checkout on the server (its .env names that database),
// or pass that URL: `DATABASE_URL=postgres://… pnpm … log:page out.html`.
// The database it read is printed and written at the top of the page.
//
// It only reads: the query runs in a read-only transaction. It is a script
// and never a route — no debug page is exposed on the internet. The file
// holds testers' novels and chats: it is written readable by its owner only
// (0600); fetch it over SSH/SFTP and delete it when done.
import { chmodSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { and, eq, gte, lt } from "drizzle-orm";
import { config } from "../config.js";
import { db } from "../db/index.js";
import { databaseName } from "../lib/database.js";
import { DAY_MS } from "../lib/time.js";
import { book, llmCall, user } from "../db/schema.js";
import { renderCallLog, type LoggedCall } from "../modules/agent/call-log-page.js";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { user: { type: "string" }, day: { type: "string" } },
});
const [out] = positionals;
if (!out || positionals.length > 1 || (values.day !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(values.day))) {
  console.error("usage: log:page <out.html> [--user <email>] [--day YYYY-MM-DD]");
  process.exit(1);
}

// A day is a UTC day, as the page shows times.
const from = values.day === undefined ? undefined : new Date(`${values.day}T00:00:00Z`);
const to = from === undefined ? undefined : new Date(from.getTime() + DAY_MS);

const calls: LoggedCall[] = await db.transaction(
  (tx) =>
    tx
      .select({
        id: llmCall.id,
        turnId: llmCall.turnId,
        role: llmCall.role,
        provider: llmCall.provider,
        model: llmCall.model,
        system: llmCall.system,
        messages: llmCall.messages,
        responseText: llmCall.responseText,
        toolCalls: llmCall.toolCalls,
        inputTokens: llmCall.inputTokens,
        cachedInputTokens: llmCall.cachedInputTokens,
        outputTokens: llmCall.outputTokens,
        durationMs: llmCall.durationMs,
        error: llmCall.error,
        createdAt: llmCall.createdAt,
        email: user.email,
        bookTitle: book.title,
      })
      .from(llmCall)
      .innerJoin(user, eq(user.id, llmCall.userId))
      .innerJoin(book, eq(book.id, llmCall.bookId))
      .where(
        and(
          values.user === undefined ? undefined : eq(user.email, values.user),
          from && gte(llmCall.createdAt, from.toISOString()),
          to && lt(llmCall.createdAt, to.toISOString()),
        ),
      ),
  { accessMode: "read only" },
);

const database = databaseName(config.databaseUrl);
writeFileSync(out, renderCallLog(calls, { database, generatedAt: new Date().toISOString() }), { mode: 0o600 });
// The mode above applies to a new file only.
chmodSync(out, 0o600);
console.log(`${calls.length} calls from database "${database}" written to ${out}`);
process.exit(0);

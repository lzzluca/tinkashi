// Prints how many migrations `db:migrate` would apply to the database
// DATABASE_URL names, and nothing else: deploy/deploy.sh reads the number to
// know whether to take a dump first (issue #228). It only reads.
//
//   DATABASE_URL=postgres://… pnpm -C apps/api exec tsx src/scripts/pending-migrations.ts
import { readFileSync } from "node:fs";
import postgres from "postgres";
import { lastAppliedMigration, pendingMigrations } from "../db/pending-migrations.js";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");

const journal: unknown = JSON.parse(readFileSync(new URL("../../drizzle/meta/_journal.json", import.meta.url), "utf8"));
const entries = (journal as { entries: { when: number }[] }).entries;

const client = postgres(url, { max: 1, onnotice: () => {} });
try {
  console.log(pendingMigrations(entries.map((entry) => entry.when), await lastAppliedMigration(client)));
} finally {
  await client.end();
}

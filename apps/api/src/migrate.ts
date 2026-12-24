// Applies the migrations of `drizzle/` that the database has not had yet, then
// ends: what a self-hosted container runs before the API starts (issue #573).
// The same migrator, table and order as `pnpm db:migrate` (drizzle-kit), which
// the public instance's deploy runs; this one needs no dev dependency.
//
//   DATABASE_URL=postgres://… node dist/migrate.js
import { fileURLToPath } from "node:url";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");

// dist/migrate.js and src/migrate.ts both sit one folder under apps/api, beside drizzle/.
const migrationsFolder = fileURLToPath(new URL("../drizzle", import.meta.url));
const client = postgres(url, { max: 1, onnotice: () => {} });
try {
  await migrate(drizzle(client), { migrationsFolder });
  console.log("migrations: up to date");
} finally {
  await client.end();
}

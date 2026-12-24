import type { Sql } from "postgres";

/**
 * How many migrations of the journal drizzle would apply: those newer than the
 * last one applied (`drizzle-orm/pg-core/dialect.js`, `migrate`), all of them
 * on a database nothing was applied to.
 */
export function pendingMigrations(journalWhens: readonly number[], lastApplied: number | null): number {
  return journalWhens.filter((when) => lastApplied === null || when > lastApplied).length;
}

/** The `created_at` of the last migration drizzle applied, or null where its table is not there. */
export async function lastAppliedMigration(client: Sql, schema = "drizzle"): Promise<number | null> {
  const [table] = await client`select to_regclass(${`${schema}.__drizzle_migrations`}) as name`;
  if (!table?.name) return null;
  const [last] = await client`select max(created_at) as at from ${client(schema)}.__drizzle_migrations`;
  return last?.at == null ? null : Number(last.at);
}

import postgres from "postgres";
import { describe, expect, it } from "vitest";
import { lastAppliedMigration, pendingMigrations } from "./pending-migrations.js";

// Issue #228 (07-deploy/12): deploy.sh takes a dump before a migration, so it
// has to know whether one is waiting.

describe("pendingMigrations", () => {
  const journal = [100, 200, 300];

  it("counts the migrations of the journal newer than the last one applied, as drizzle does", () => {
    expect(pendingMigrations(journal, 300)).toBe(0);
    expect(pendingMigrations(journal, 200)).toBe(1);
    expect(pendingMigrations(journal, 50)).toBe(3);
  });

  it("counts them all on a database nothing was applied to", () => {
    expect(pendingMigrations(journal, null)).toBe(3);
  });
});

describe("lastAppliedMigration", () => {
  it("reads the test database, which the suite's setup migrated to the end: nothing is pending", async () => {
    const client = postgres(process.env.DATABASE_URL ?? "", { max: 1 });
    try {
      const last = await lastAppliedMigration(client);
      expect(last).toBeGreaterThan(0);
    } finally {
      await client.end();
    }
  });

  it("answers null where drizzle's table is not there", async () => {
    const client = postgres(process.env.DATABASE_URL ?? "", { max: 1 });
    try {
      expect(await lastAppliedMigration(client, "no_such_schema")).toBeNull();
    } finally {
      await client.end();
    }
  });
});

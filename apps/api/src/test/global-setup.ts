import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { TEST_DATABASE, testDatabaseUrl } from "../lib/database.js";

/** Creates the test database (`TEST_DATABASE`) when missing and brings it to the latest migration. */
export default async function setup(): Promise<void> {
  const adminUrl = process.env.DATABASE_URL;
  if (!adminUrl) throw new Error("DATABASE_URL is needed to reach the server the test database lives on");

  const admin = postgres(adminUrl, { max: 1 });
  const existing = await admin`select 1 from pg_database where datname = ${TEST_DATABASE}`;
  if (existing.length === 0) await admin.unsafe(`create database ${TEST_DATABASE}`);
  await admin.end();

  const client = postgres(testDatabaseUrl(adminUrl), { max: 1, onnotice: () => {} });
  await migrate(drizzle(client), { migrationsFolder: "./drizzle" });
  await client.end();
}

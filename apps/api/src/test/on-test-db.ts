import "dotenv/config";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { testDatabaseUrl } from "../lib/database.js";
import setup from "./global-setup.js";

// Runs a module of the API on the test database: `tsx src/test/on-test-db.ts <module>`.
// The API itself (on TEST_PORT, 4100), the seed, the fixtures.
const [, , target] = process.argv;
if (!target) throw new Error("usage: tsx src/test/on-test-db.ts <module>");

await setup();
process.env.DATABASE_URL = testDatabaseUrl(process.env.DATABASE_URL ?? "");
process.env.PORT = process.env.TEST_PORT ?? "4100";
await import(pathToFileURL(resolve(target)).href);

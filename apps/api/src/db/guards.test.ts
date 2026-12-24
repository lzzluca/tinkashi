import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { expect, it } from "vitest";

const run = (script: string, env: Record<string, string>) =>
  promisify(execFile)("npx", ["tsx", script], { env: { ...process.env, ...env } }).then(
    () => ({ failed: false, stderr: "" }),
    (err: { stderr: string }) => ({ failed: true, stderr: err.stderr }),
  );

it("db:fixtures refuses any database but the test one", async () => {
  // An address nothing listens on: a missing guard fails too, but on the connection.
  const result = await run("src/db/fixtures.ts", { DATABASE_URL: "postgres://x:y@127.0.0.1:1/ink_dev" });
  expect(result.failed).toBe(true);
  expect(result.stderr).toMatch(/only runs on the test database/);
}, 30_000);

it("db:seed refuses to run in production", async () => {
  // A production env has no DEV_INK_PROVIDER (the configuration refuses it); the local env file sets one.
  const result = await run("src/db/seed.ts", {
    NODE_ENV: "production",
    JWT_SECRET: "x",
    WEB_ORIGIN: "http://x",
    DEV_INK_PROVIDER: "",
  });
  expect(result.failed).toBe(true);
  expect(result.stderr).toMatch(/refuses to run with NODE_ENV=production/);
}, 30_000);

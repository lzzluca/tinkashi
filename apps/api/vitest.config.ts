import "dotenv/config";
import { randomBytes } from "node:crypto";
import { defineConfig } from "vitest/config";
import { testDatabaseUrl } from "./src/lib/database.js";

// Tests never see the development database: whatever DATABASE_URL says, they
// get the test database on the same server (created and migrated by the setup).
const admin = process.env.DATABASE_URL ?? "";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    globalSetup: "./src/test/global-setup.ts",
    // bcrypt and the test database under a loaded machine (the web suite runs beside this one): 5s was not enough.
    testTimeout: 20_000,
    env: {
      DATABASE_URL: testDatabaseUrl(admin),
      ADMIN_DATABASE_URL: admin,
      // A master key of its own for every run, never the one of the env file.
      LLM_MASTER_KEY: randomBytes(32).toString("base64"),
      // No trial from the env file: a test that wants one passes its own, on the mock.
      TRIAL_API_KEY: "",
    },
  },
});

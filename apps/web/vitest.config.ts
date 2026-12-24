import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    // a tsx script with its own runner, not a vitest suite
    exclude: ["src/lib/bookFiles.test.ts", "node_modules/**"],
  },
});

import { expect, it, vi } from "vitest";
import { buildApp } from "./app.js";
import { db } from "./db/index.js";

it("an API on the test database says so in its health answer", async () => {
  const app = await buildApp({ logger: false });
  const res = await app.inject({ method: "GET", url: "/health" });
  expect(res.json()).toEqual({ ok: true, database: "test" });
  await app.close();
});

it("an API that cannot reach its database does not say it is healthy", async () => {
  const app = await buildApp({ logger: false });
  const execute = vi.spyOn(db, "execute").mockRejectedValueOnce(new Error("connection refused"));
  const res = await app.inject({ method: "GET", url: "/health" });
  expect(res.statusCode).toBe(500);
  expect(res.json()).toEqual({ error: "Internal server error" });
  execute.mockRestore();
  await app.close();
});

import { Writable } from "node:stream";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { DrizzleQueryError } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../app.js";
import { db } from "../db/index.js";

// A failed query's error, as Drizzle throws it, holds the query's parameters.
const SECRET = "the text of a scene";
const failure = () => new DrizzleQueryError("update scene set content = $1", [SECRET], new Error("the disk is full"));

let app: FastifyInstance;
let logged = "";
beforeAll(async () => {
  const stream = new Writable({
    write(chunk, _encoding, done) {
      logged += String(chunk);
      done();
    },
  });
  app = await buildApp({ logger: { stream } });
});
afterAll(() => app.close());

describe("a failed query in the log", () => {
  it("says what the database said and none of the query's parameters, when a request fails on it", async () => {
    const select = vi.spyOn(db, "select").mockImplementation(() => {
      throw failure();
    });
    const res = await app.inject({ method: "POST", url: "/api/auth/login", payload: { email: "a@test.local", password: "correct horse battery" } });
    select.mockRestore();
    expect(res.statusCode).toBe(500);
    expect(res.body).not.toContain(SECRET);
    expect(logged).toContain("the disk is full");
    expect(logged).not.toContain(SECRET);
  });

  it("says the same when the error is logged beside a message", () => {
    logged = "";
    app.log.error({ err: failure() }, "llm call not logged");
    expect(logged).toContain("the disk is full");
    expect(logged).not.toContain(SECRET);
  });
});

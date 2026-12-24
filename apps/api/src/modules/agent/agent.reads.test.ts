import type { FastifyInstance } from "fastify";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AgentStreamEvent } from "@ink/shared";
import { buildApp } from "../../app.js";
import { db } from "../../db/index.js";
import { catalogueLLM } from "../../lib/llm-catalogue.js";
import { mockLLM, says } from "../../test/mock-llm.js";
import { signedInUser } from "../../test/user.js";

// The catalogue as it is, with the function that builds a provider's client watched.
vi.mock("../../lib/llm-catalogue.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../lib/llm-catalogue.js")>();
  return { ...actual, catalogueLLM: vi.fn(actual.catalogueLLM) };
});

let app: FastifyInstance;
afterEach(async () => {
  vi.restoreAllMocks();
  await app.close();
});

/** An API with a trial on the mock, and a signed-in user with a book on it. */
async function start() {
  app = await buildApp({
    logger: false,
    checkKey: async () => ({ ok: true }),
    envLLM: null,
    // A function: each call gets a stream of its own.
    trial: { llm: () => mockLLM({ chat: { doStream: async () => says("Ciao.") } }), provider: "OpenAI", tokens: 1000, dailyTokens: Number.MAX_SAFE_INTEGER },
  });
  const { headers } = await signedInUser(app);
  const book = await app.inject({ method: "POST", url: "/api/books", headers, payload: { title: "Test book" } });
  return { headers, bookId: book.json<{ id: string }>().id };
}

/** How many times each of the two tables is read, from here on, by any query of the process. */
function countReads() {
  const queries = vi.spyOn(db.$client, "unsafe");
  const of = (table: string) => queries.mock.calls.filter(([query]) => query.includes(`from "${table}"`)).length;
  return () => ({ modelSettings: of("model_settings"), trial: of("trial") });
}

describe("what one request reads of the model settings and of the trial", () => {
  it("a chat request: both once before the turn and once after it, and the trial once for the gate of each call", async () => {
    const { headers, bookId } = await start();
    const reads = countReads();

    const res = await app.inject({ method: "POST", url: "/api/agent/chat", headers, payload: { bookId, message: "Ciao" } });

    const events = res.body.split("\n").filter(Boolean).map((line) => JSON.parse(line) as AgentStreamEvent);
    expect(events.at(-1)).toMatchObject({ type: "trial" });
    // The turn made one call to the model: one read by the trial's gate.
    expect(reads()).toEqual({ modelSettings: 2, trial: 3 });
  });

  it("the model's name and the trial, for the panel: each once", async () => {
    const { headers } = await start();
    const reads = countReads();

    const res = await app.inject({ method: "GET", url: "/api/agent/model", headers });

    expect(res.json()).toMatchObject({ model: "mock", writerModel: "mock", trial: { percentUsed: 0 } });
    expect(reads()).toEqual({ modelSettings: 1, trial: 1 });
  });

  it("the name of a saved model, with no provider client built: the settings once, the trial never", async () => {
    const { headers } = await start();
    const payload = { provider: "deepseek", chatModel: "deepseek-flash", apiKey: "sk-test-0123456789abcdefWXYZ" };
    expect((await app.inject({ method: "PUT", url: "/api/model", headers, payload })).statusCode).toBe(200);
    vi.mocked(catalogueLLM).mockClear();
    const reads = countReads();

    const res = await app.inject({ method: "GET", url: "/api/agent/model", headers });

    expect(res.json()).toEqual({ model: "DeepSeek V4.1 Flash", writerModel: "DeepSeek V4.1 Flash", trial: null });
    expect(catalogueLLM).not.toHaveBeenCalled();
    expect(reads()).toEqual({ modelSettings: 1, trial: 0 });
  });

  // `11-real-book-test/33` (#328).
  it("the writer model's name beside the chat's, when the user chose another one to write", async () => {
    const { headers } = await start();
    const payload = { provider: "deepseek", chatModel: "deepseek-flash", writerModel: "deepseek-v4-pro", apiKey: "sk-test-0123456789abcdefWXYZ" };
    expect((await app.inject({ method: "PUT", url: "/api/model", headers, payload })).statusCode).toBe(200);

    const res = await app.inject({ method: "GET", url: "/api/agent/model", headers });

    expect(res.json()).toEqual({ model: "DeepSeek V4.1 Flash", writerModel: "DeepSeek V4 Pro", trial: null });
  });
});

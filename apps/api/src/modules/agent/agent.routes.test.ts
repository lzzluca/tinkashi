import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { afterEach, describe, expect, it } from "vitest";
import type { AgentStreamEvent } from "@ink/shared";
import { buildApp, type AppOptions } from "../../app.js";
import { config } from "../../config.js";
import { db } from "../../db/index.js";
import { chatTurn, modelSettings } from "../../db/schema.js";
import { sealSecret } from "../../lib/secret-box.js";
import { mockLLM, says } from "../../test/mock-llm.js";
import { signedInUser } from "../../test/user.js";
import { LIMITS } from "../../lib/rate-limits.js";

const KEY = "sk-test-0123456789abcdefWXYZ";

/** A provider that streams one line, OpenAI-shaped, and records what it was asked. */
function fakeProvider() {
  const requests: { url: string; authorization: string | null; model: unknown }[] = [];
  const chunk = (delta: object, finish: string | null) =>
    `data: ${JSON.stringify({ id: "c1", created: 0, model: "m", choices: [{ index: 0, delta, finish_reason: finish }] })}\n\n`;
  const fetch: typeof globalThis.fetch = async (input, init) => {
    requests.push({
      url: String(input),
      authorization: new Headers(init?.headers).get("authorization"),
      model: JSON.parse(String(init?.body)).model,
    });
    const body = chunk({ role: "assistant", content: "From the user's own provider." }, null) + chunk({}, "stop") + "data: [DONE]\n\n";
    return new Response(body, { headers: { "content-type": "text/event-stream" } });
  };
  return { requests, fetch };
}

let app: FastifyInstance;
afterEach(() => app.close());

/** An API with the given LLM set-up, and a signed-in user with a book on it. */
async function start(options: AppOptions) {
  app = await buildApp({ logger: false, checkKey: async () => ({ ok: true }), ...options });
  const { id: userId, headers } = await signedInUser(app);
  const book = await app.inject({ method: "POST", url: "/api/books", headers, payload: { title: "Test book" } });
  const bookId = book.json<{ id: string }>().id;

  const turn = async (): Promise<AgentStreamEvent[]> => {
    const res = await app.inject({ method: "POST", url: "/api/agent/chat", headers, payload: { bookId, message: "Ciao" } });
    expect(res.statusCode).toBe(200);
    return res.body.split("\n").filter(Boolean).map((line) => JSON.parse(line) as AgentStreamEvent);
  };
  const modelName = async () => (await app.inject({ method: "GET", url: "/api/agent/model", headers })).json<{ model: string }>().model;
  const saveKey = () =>
    app.inject({ method: "PUT", url: "/api/model", headers, payload: { provider: "deepseek", chatModel: "deepseek-flash", apiKey: KEY } });
  return { userId, bookId, headers, turn, modelName, saveKey };
}

const textOf = (events: AgentStreamEvent[]) => events.flatMap((e) => (e.type === "text_delta" ? [e.text] : [])).join("");
const savedTurns = (bookId: string) => db.select().from(chatTurn).where(eq(chatTurn.bookId, bookId));

/** The env's LLM, counting how many times it was asked for. */
function envFallback() {
  const state = { asked: 0 };
  const envLLM = () => {
    state.asked += 1;
    return mockLLM({ chat: { doStream: says("From the env's model.") } });
  };
  return { state, envLLM };
}

describe("which LLM a turn runs on", () => {
  it("the user's own key and model, at the provider's address, when one is saved", async () => {
    const provider = fakeProvider();
    const env = envFallback();
    const user = await start({ envLLM: env.envLLM, llmFetch: provider.fetch });
    expect((await user.saveKey()).statusCode).toBe(200);

    const events = await user.turn();

    expect(textOf(events)).toBe("From the user's own provider.");
    expect(events.at(-1)).toMatchObject({ type: "done" });
    expect(provider.requests).toEqual([
      { url: "https://api.deepseek.com/chat/completions", authorization: `Bearer ${KEY}`, model: "deepseek-flash" },
    ]);
    expect(env.state.asked).toBe(0);
    expect(await user.modelName()).toBe("DeepSeek V4.1 Flash");
  });

  it("none without a key and without env fallback: Ink says where to add one, and nothing is saved", async () => {
    const provider = fakeProvider();
    const user = await start({ envLLM: null, llmFetch: provider.fetch });

    const events = await user.turn();

    expect(events).toHaveLength(1);
    expect(textOf(events)).toMatch(/API key/);
    expect(textOf(events)).toMatch(/Settings › Model/);
    expect(provider.requests).toHaveLength(0);
    expect(await savedTurns(user.bookId)).toHaveLength(0);
    expect(await user.modelName()).toBe("");
  });

  it("the env's, without a key, when the env fallback is set", async () => {
    const env = envFallback();
    const user = await start({ envLLM: env.envLLM });

    expect(textOf(await user.turn())).toBe("From the env's model.");
    expect(await user.modelName()).toBe("mock");
  });

  it("none when the saved key can no longer be read: never the env's key", async () => {
    const provider = fakeProvider();
    const env = envFallback();
    const user = await start({ envLLM: env.envLLM, llmFetch: provider.fetch });
    await user.saveKey();
    // As after a change of master key, or a row copied from another user.
    await db
      .update(modelSettings)
      .set({ keySealed: sealSecret(KEY, config.llmMasterKey!, randomUUID()) })
      .where(eq(modelSettings.userId, user.userId));

    const events = await user.turn();

    expect(textOf(events)).toMatch(/can no longer be read/);
    expect(textOf(events)).toMatch(/Settings › Model/);
    expect(provider.requests).toHaveLength(0);
    expect(env.state.asked).toBe(0);
    expect(await user.modelName()).toBe("");
  });
});

// GitHub issue #184 (30-chat-limits/01).
describe("the limit on one account's chat turns", () => {
  it("answers the turn over the limit a 429 with the limits' message, and still serves another account", async () => {
    const user = await start({ envLLM: envFallback().envLLM, trial: null });
    const { max } = LIMITS.chatPerUser;
    for (let i = 0; i < max; i++) expect(textOf(await user.turn())).toBe("From the env's model.");

    const over = await app.inject({ method: "POST", url: "/api/agent/chat", headers: user.headers, payload: { bookId: user.bookId, message: "Ciao" } });
    expect(over.statusCode).toBe(429);
    expect(over.json<{ error: string }>().error).toMatch(/^Too many attempts\. Try again in /);
    expect(Number(over.headers["retry-after"])).toBeGreaterThan(0);
    expect(await savedTurns(user.bookId)).toHaveLength(max);

    const other = await signedInUser(app);
    const book = await app.inject({ method: "POST", url: "/api/books", headers: other.headers, payload: { title: "Another book" } });
    const served = await app.inject({
      method: "POST",
      url: "/api/agent/chat",
      headers: other.headers,
      payload: { bookId: book.json<{ id: string }>().id, message: "Ciao" },
    });
    expect(served.statusCode).toBe(200);
  });
});

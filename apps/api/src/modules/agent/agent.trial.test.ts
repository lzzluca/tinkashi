import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AgentStreamEvent, TrialStatus } from "@ink/shared";
import { buildApp, type AppOptions } from "../../app.js";
import { config } from "../../config.js";
import { db } from "../../db/index.js";
import { chatTurn, llmCall, modelSettings, scene, trial } from "../../db/schema.js";
import { sealSecret } from "../../lib/secret-box.js";
import { calls, handle, mockLLM, says } from "../../test/mock-llm.js";
import { signedInUser } from "../../test/user.js";
import { resolveLLM } from "../model/model.service.js";
import { trialWelcome } from "../model/trial-budget.js";
import { trialGate, trialSource } from "../model/trial.service.js";
import { agentChat, type AgentLog } from "./agent.service.js";

const BUDGET = 1000;
/** A day's ceiling no test reaches: the day's count is one row, shared by every test file of a run. */
const NO_CEILING = Number.MAX_SAFE_INTEGER;

let app: FastifyInstance;
afterEach(() => app.close());

/** An API whose trial runs on the mock given, and a signed-in user with a book on it. */
async function start(script: Parameters<typeof mockLLM>[0], options: AppOptions = {}) {
  const llm = mockLLM(script);
  app = await buildApp({
    logger: false,
    checkKey: async () => ({ ok: true }),
    envLLM: null,
    trial: { llm: () => llm, provider: "OpenAI", tokens: BUDGET, dailyTokens: NO_CEILING },
    ...options,
  });
  const { id: userId, headers } = await signedInUser(app);
  const book = await app.inject({ method: "POST", url: "/api/books", headers, payload: { title: "Test book" } });
  const bookId = book.json<{ id: string }>().id;

  const turn = async (message = "Ciao"): Promise<AgentStreamEvent[]> => {
    const res = await app.inject({ method: "POST", url: "/api/agent/chat", headers, payload: { bookId, message } });
    expect(res.statusCode).toBe(200);
    return res.body.split("\n").filter(Boolean).map((line) => JSON.parse(line) as AgentStreamEvent);
  };
  const modelName = async () => (await app.inject({ method: "GET", url: "/api/agent/model", headers })).json<{ model: string }>().model;
  const used = async () => (await db.select().from(trial).where(eq(trial.userId, userId)))[0]?.tokensUsed ?? 0;
  const spend = (tokensUsed: number) =>
    db.insert(trial).values({ userId, tokensUsed }).onConflictDoUpdate({ target: trial.userId, set: { tokensUsed } });
  return { llm, userId, headers, bookId, turn, modelName, used, spend };
}

const textOf = (events: AgentStreamEvent[]) => events.flatMap((e) => (e.type === "text_delta" ? [e.text] : [])).join("");
const savedTurns = (bookId: string) => db.select().from(chatTurn).where(eq(chatTurn.bookId, bookId));

describe("a turn on the trial", () => {
  it("answers a new account with no key and no set-up, and counts what the calls report", async () => {
    // A function: each turn gets a stream of its own.
    const user = await start({ chat: { doStream: async () => says("From the trial's model.") } });

    const events = await user.turn();

    expect(textOf(events)).toBe("From the trial's model.");
    expect(events.some((e) => e.type === "done")).toBe(true);
    expect(await user.modelName()).toBe("mock");
    // The mock reports 10 tokens in and 5 out for its one call.
    expect(await user.used()).toBe(15);

    await user.turn();
    expect(await user.used()).toBe(30);
  });

  it("is refused before any call once the budget is used: Ink says where to add a key, and nothing is saved", async () => {
    const user = await start({ chat: { doStream: says("Never said.") } });
    await user.spend(BUDGET);

    const events = await user.turn();

    // Ink's line, and where the trial stands: no turn in between.
    expect(events.map((e) => e.type)).toEqual(["text_delta", "trial"]);
    expect(events.at(-1)).toEqual({ type: "trial", trial: { percentUsed: 100, low: true, welcome: null } });
    expect(textOf(events)).toMatch(/trial has ended/);
    expect(textOf(events)).toMatch(/API key/);
    expect(textOf(events)).toMatch(/Settings › Model/);
    expect(user.llm.chat.doStreamCalls).toHaveLength(0);
    expect(await savedTurns(user.bookId)).toHaveLength(0);
    expect(await user.modelName()).toBe("");
    expect(await user.used()).toBe(BUDGET);
  });

  it("is not what answers an account whose saved key cannot be read", async () => {
    const user = await start({ chat: { doStream: says("Never said.") } });
    await db.insert(modelSettings).values({
      userId: user.userId,
      provider: "deepseek",
      chatModel: "deepseek-flash",
      keySealed: sealSecret("sk-test-0123456789abcdef", config.llmMasterKey!, randomUUID()),
      keyLast4: "cdef",
    });

    expect(textOf(await user.turn())).toMatch(/can no longer be read/);
    expect(user.llm.chat.doStreamCalls).toHaveLength(0);
  });

  it("does not exist on a server with no trial key: Ink asks for a key", async () => {
    const user = await start({}, { trial: null });

    expect(textOf(await user.turn())).toMatch(/I need an API key/);
  });

  it("ends for good when the account saves a key of its own: removing the key does not bring it back", async () => {
    const requests: string[] = [];
    const llmFetch: typeof globalThis.fetch = async (input) => {
      requests.push(String(input));
      const chunk = (delta: object, finish: string | null) =>
        `data: ${JSON.stringify({ id: "c1", created: 0, model: "m", choices: [{ index: 0, delta, finish_reason: finish }] })}\n\n`;
      return new Response(chunk({ role: "assistant", content: "From the user's own provider." }, null) + chunk({}, "stop") + "data: [DONE]\n\n", {
        headers: { "content-type": "text/event-stream" },
      });
    };
    const user = await start({ chat: { doStream: says("Never said.") } }, { llmFetch });
    const key = (method: "PUT" | "DELETE") =>
      app.inject({
        method,
        url: "/api/model",
        headers: user.headers,
        ...(method === "PUT" ? { payload: { provider: "deepseek", chatModel: "deepseek-flash", apiKey: "sk-test-0123456789abcdefWXYZ" } } : {}),
      });

    expect((await key("PUT")).statusCode).toBe(200);
    expect(textOf(await user.turn())).toBe("From the user's own provider.");
    expect(requests).toHaveLength(1);

    expect((await key("DELETE")).statusCode).toBe(200);
    expect(textOf(await user.turn())).toMatch(/I need an API key/);
    expect(await user.modelName()).toBe("");
    expect(user.llm.chat.doStreamCalls).toHaveLength(0);
    expect(requests).toHaveLength(1);
  });

  // GitHub issue #185 (31-trial-abuse/01).
  it("pauses for every account on it once the day's ceiling is reached: Ink says so and no model is called; an account on its own key is served", async () => {
    const llmFetch: typeof globalThis.fetch = async () => {
      const chunk = (delta: object, finish: string | null) =>
        `data: ${JSON.stringify({ id: "c1", created: 0, model: "m", choices: [{ index: 0, delta, finish_reason: finish }] })}\n\n`;
      return new Response(chunk({ role: "assistant", content: "From the user's own provider." }, null) + chunk({}, "stop") + "data: [DONE]\n\n", {
        headers: { "content-type": "text/event-stream" },
      });
    };
    const llm = mockLLM({ chat: { doStream: says("Never said.") } });
    const user = await start({}, { llmFetch, trial: { llm: () => llm, provider: "OpenAI", tokens: BUDGET, dailyTokens: 1 } });
    // Someone, today, used a token of the trial: the ceiling of one is reached.
    await (await trialGate(user.userId, BUDGET, NO_CEILING).enter())(1);

    const events = await user.turn();

    expect(events.map((e) => e.type)).toEqual(["text_delta", "trial"]);
    expect(textOf(events)).toMatch(/Daily limit reached/);
    expect(textOf(events)).toMatch(/tomorrow/);
    expect(textOf(events)).toMatch(/Settings › Model/);
    expect(llm.chat.doStreamCalls).toHaveLength(0);
    expect(await savedTurns(user.bookId)).toHaveLength(0);
    // Paused, not spent: the account's own trial is where it was.
    expect(await user.used()).toBe(1);

    const saved = await app.inject({
      method: "PUT",
      url: "/api/model",
      headers: user.headers,
      payload: { provider: "deepseek", chatModel: "deepseek-flash", apiKey: "sk-test-0123456789abcdefWXYZ" },
    });
    expect(saved.statusCode).toBe(200);
    expect(textOf(await user.turn())).toBe("From the user's own provider.");
  });

  it("stops between two writer calls when the budget ends mid-turn: what was written stays, and Ink says how many were left out", async () => {
    // The four writes that run together are all let in before one ends: none answers until the fourth has asked.
    let asked = 0;
    let open = (): void => {};
    const four = new Promise<void>((resolve) => (open = resolve));
    const together = async () => {
      if (++asked === 4) open();
      await four;
      return says("She left before the light.");
    };
    // The scenes exist only after the user does: the chat's first step reads their ids when it is asked.
    let sceneIds: string[] = [];
    let step = 0;
    const user = await start({
      chat: { doStream: async () => (step++ === 0 ? calls("editScenes", { writes: "prose", sceneIds, instruction: "Write it" }) : says("Never said.")) },
      writer: { doStream: together },
    });
    // Six proposals, each edited in place. (Six scenes of the book would each get a new proposal:
    // that no longer deadlocks, `proposeScenes` takes a row lock on the book. This test predates it.)
    const proposed = await app.inject({
      method: "POST",
      url: `/api/novel/${user.bookId}/scenes/propose`,
      headers: user.headers,
      payload: { scenes: ["One", "Two", "Three", "Four", "Five", "Six"].map((title) => ({ title, content: "A plan." })) },
    });
    sceneIds = proposed.json<{ id: string }[]>().map(handle);
    // Room for the chat's call and one more: every call reports 15 tokens.
    await user.spend(BUDGET - 30);

    const events = await user.turn("Scrivi tutte le scene");

    const proposals = (await db.select().from(scene).where(eq(scene.bookId, user.bookId))).filter((s) => s.status === "proposed");
    expect(proposals.map((p) => p.content).sort()).toEqual([
      ...Array<string>(2).fill("A plan."),
      ...Array<string>(4).fill("She left before the light."),
    ]);
    expect(user.llm.writer.doStreamCalls).toHaveLength(4);
    // The chat's second step was refused too: Ink's last words are the server's.
    expect(user.llm.chat.doStreamCalls).toHaveLength(1);
    expect(textOf(events)).toMatch(/trial has ended/);
    expect(textOf(events)).toMatch(/2 scenes were not written/);
    expect(textOf(events)).toMatch(/Settings › Model/);
    expect(events.some((e) => e.type === "error")).toBe(false);
  });

  it("ends on Ink's line, with no error, when the budget ends inside a review", async () => {
    // The budget ends while the chat's call is in flight, whenever that call is counted:
    // the reviewer's call is refused, and so is the chat's next step.
    let useUp = async (): Promise<void> => {};
    const user = await start({
      chat: {
        doStream: async () => {
          await useUp();
          return calls("review", { check: "causes" });
        },
      },
      writer: { doStream: says("Never reviewed.") },
    });
    useUp = async () => void (await user.spend(BUDGET));

    const events = await user.turn("Rivedi la struttura");

    expect(user.llm.writer.doStreamCalls).toHaveLength(0);
    expect(user.llm.chat.doStreamCalls).toHaveLength(1);
    expect(textOf(events)).toMatch(/trial has ended/);
    expect(textOf(events)).toMatch(/Settings › Model/);
    expect(textOf(events)).not.toMatch(/not written/);
    expect(events.some((e) => e.type === "error")).toBe(false);
  });

  it("keeps the owner's key out of the server's log, the console and the call log when the provider's error echoes it", async () => {
    const ownerKey = "sk-test-OWNER-RECOGNISABLE-0025";
    const sent: (string | null)[] = [];
    // The provider refuses the call and echoes the key it was sent, as some do.
    const refusing: typeof globalThis.fetch = async (_input, init) => {
      sent.push(new Headers(init?.headers).get("authorization"));
      return Response.json({ error: { message: `Incorrect API key provided: ${ownerKey}` } }, { status: 401 });
    };
    const user = await start({});
    // The LLM as the app builds it from TRIAL_API_KEY, resolved for an account with no key of its own.
    const { llm } = await resolveLLM(user.userId, {
      masterKey: null,
      envLLM: null,
      trial: trialSource({ apiKey: ownerKey, provider: "deepseek", model: "deepseek-flash", tokens: BUDGET, dailyTokens: NO_CEILING }, refusing),
    });
    if (typeof llm === "string") throw new Error(`no trial LLM: ${llm}`);
    const logged: { details: object; message: string }[] = [];
    const recording: AgentLog = { info() {}, warn() {}, error: (details, message) => logged.push({ details, message }) };
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    // As a console or a logger writes it: every own property of an error, its message, stack and cause included.
    const written = (value: unknown) =>
      JSON.stringify(value, (_key, v: unknown) =>
        v instanceof Error ? { ...v, name: v.name, message: v.message, stack: v.stack, cause: v.cause } : v,
      );

    const events: AgentStreamEvent[] = [];
    try {
      for await (const event of agentChat("Ciao", user.bookId, user.userId, recording, llm)) events.push(event);

      expect(written([consoleError.mock.calls, logged])).not.toContain(ownerKey);
    } finally {
      consoleError.mockRestore();
    }
    // The call was made on the owner's key, and the provider's answer came back with it.
    expect(sent).toEqual([`Bearer ${ownerKey}`]);
    expect(events).toEqual([{ type: "error", message: "the model did not answer" }]);
    expect(logged.map((entry) => entry.message)).toEqual(["agent turn failed"]);
    expect(written(logged)).toContain("Incorrect API key provided: [key]");
    const rows = await db.select().from(llmCall).where(eq(llmCall.bookId, user.bookId));
    expect(rows.map((r) => r.error)).toEqual(["Incorrect API key provided: [key]"]);
    expect(JSON.stringify(rows)).not.toContain(ownerKey);
  });

  it.each([
    ["createScenes", () => ({ instruction: "Two opening scenes" })],
    ["splitScene", (sceneId: string) => ({ sceneIds: [sceneId], instruction: "In two" })],
    ["writePlot", () => ({ instruction: "A woman finds a letter" })],
  ])("keeps the owner's key from the chat model and from what is stored when a tool's call fails echoing it: %s", async (toolName, input) => {
    const ownerKey = "sk-test-OWNER-RECOGNISABLE-0053";
    const providerSaid = "Incorrect API key provided";
    const chunk = (delta: object, finish: string | null) =>
      `data: ${JSON.stringify({ id: "c1", created: 0, model: "m", choices: [{ index: 0, delta, finish_reason: finish }] })}\n\n`;
    const streamed = (...chunks: string[]) =>
      new Response(chunks.join("") + "data: [DONE]\n\n", { headers: { "content-type": "text/event-stream" } });
    // The book's one scene, proposed below: the tool call names it by id.
    let sceneId = "";
    const toolCall = () => ({ index: 0, id: "call_1", type: "function", function: { name: toolName, arguments: JSON.stringify(input(sceneId)) } });
    const sent: string[] = [];
    // The provider, on the owner's key: the chat calls the tool, the tool's own call is refused
    // with the key echoed, as some do, and the chat is asked again.
    const provider: typeof globalThis.fetch = async (_input, init) => {
      sent.push(String(init?.body));
      if (sent.length === 1) return streamed(chunk({ role: "assistant", tool_calls: [toolCall()] }, null), chunk({}, "tool_calls"));
      if (sent.length === 2) return Response.json({ error: { message: `${providerSaid}: ${ownerKey}` } }, { status: 401 });
      return streamed(chunk({ role: "assistant", content: "Non ci sono riuscito." }, null), chunk({}, "stop"));
    };
    const user = await start({});
    const proposed = await app.inject({
      method: "POST",
      url: `/api/novel/${user.bookId}/scenes/propose`,
      headers: user.headers,
      payload: { scenes: [{ title: "One", content: "Anna finds the letter. She leaves at dawn." }] },
    });
    sceneId = handle(proposed.json<{ id: string }[]>()[0]!);
    // No call reports its usage here: a budget the estimates do not use up.
    const { llm } = await resolveLLM(user.userId, {
      masterKey: null,
      envLLM: null,
      trial: trialSource({ apiKey: ownerKey, provider: "deepseek", model: "deepseek-flash", tokens: 10_000_000, dailyTokens: NO_CEILING }, provider),
    });
    if (typeof llm === "string") throw new Error(`no trial LLM: ${llm}`);
    const silent: AgentLog = { info() {}, warn() {}, error() {} };

    const events: AgentStreamEvent[] = [];
    for await (const event of agentChat("Fallo", user.bookId, user.userId, silent, llm)) events.push(event);

    // The turn went on to its end: the chat was asked again with the tool's answer, and the turn was saved.
    expect(sent).toHaveLength(3);
    expect(events).toContainEqual({ type: "error", message: `${toolName} failed: the model did not answer` });
    expect(sent[2]).toContain("the model did not answer");
    const turns = await savedTurns(user.bookId);
    expect(turns).toHaveLength(1);
    const rows = await db.select().from(llmCall).where(eq(llmCall.bookId, user.bookId));
    // What the call log keeps of the failed call itself is its error, the key cut: not what is checked here.
    const kept = JSON.stringify([sent[2], turns, rows.map((r) => [r.messages, r.responseText])]);
    expect(kept).not.toContain(ownerKey);
    expect(kept).not.toContain(providerSaid);
    expect(JSON.stringify(rows)).not.toContain(ownerKey);
  });

  it("ends on Ink's line, with no error, when the budget ends inside a tool that outlines", async () => {
    // The budget ends while the chat's call is in flight, whenever that call is counted:
    // the tool's own call is refused, and so is the chat's next step.
    let useUp = async (): Promise<void> => {};
    const user = await start({
      chat: {
        doStream: async () => {
          await useUp();
          return calls("createScenes", { instruction: "Two opening scenes" });
        },
      },
    });
    useUp = async () => void (await user.spend(BUDGET));

    const events = await user.turn("Proponi due scene");

    expect(user.llm.writer.doGenerateCalls).toHaveLength(0);
    expect(user.llm.chat.doStreamCalls).toHaveLength(1);
    expect(textOf(events)).toMatch(/trial has ended/);
    expect(events.some((e) => e.type === "error")).toBe(false);
  });
});

describe("what is left of the trial", () => {
  const trialOf = async (headers: { authorization: string }) =>
    (await app.inject({ method: "GET", url: "/api/agent/model", headers })).json<{ trial: TrialStatus | null }>().trial;

  it("is told with the model's name: nothing used and Ink's first message, then the percentage", async () => {
    const user = await start({ chat: { doStream: says("Ciao.") } });

    expect(await trialOf(user.headers)).toEqual({ percentUsed: 0, low: false, welcome: trialWelcome(BUDGET, "OpenAI") });

    await user.spend(BUDGET * 0.9);
    expect(await trialOf(user.headers)).toEqual({ percentUsed: 90, low: true, welcome: null });
  });

  it("is nobody else's: another account's spending does not show", async () => {
    const user = await start({});
    await user.spend(BUDGET);
    const other = await signedInUser(app);

    expect((await trialOf(other.headers))?.percentUsed).toBe(0);
  });

  it("is none with a key of one's own, and none on a server without a trial", async () => {
    const user = await start({});
    await app.inject({
      method: "PUT",
      url: "/api/model",
      headers: user.headers,
      payload: { provider: "deepseek", chatModel: "deepseek-flash", apiKey: "sk-test-0123456789abcdefWXYZ" },
    });
    expect(await trialOf(user.headers)).toBeNull();
    await app.close();

    const without = await start({}, { trial: null });
    expect(await trialOf(without.headers)).toBeNull();
  });

  it("ends every turn's stream; the turn that crosses half, and the one that crosses 85%, end with Ink's line too", async () => {
    const user = await start({ chat: { doStream: async () => says("Ciao.") } });
    const after = async () => {
      const events = await user.turn();
      return { text: textOf(events), last: events.at(-1) };
    };

    expect(await after()).toEqual({ text: "Ciao.", last: { type: "trial", trial: { percentUsed: 1, low: false, welcome: null } } });

    // Each turn reports 15 tokens of the 1000.
    await user.spend(BUDGET / 2 - 10);
    const half = await after();
    expect(half.text).toMatch(/^Ciao\.\n\nHalf of the trial is used/);
    expect(half.last).toEqual({ type: "trial", trial: { percentUsed: 50, low: false, welcome: null } });
    expect((await after()).text).toBe("Ciao.");

    await user.spend(BUDGET * 0.85 - 10);
    const low = await after();
    expect(low.text).toMatch(/85% of the trial is used/);
    expect(low.text).toMatch(/Settings › Model/);
    expect(low.last).toEqual({ type: "trial", trial: { percentUsed: 85, low: true, welcome: null } });
    expect((await after()).text).toBe("Ciao.");
  });
});

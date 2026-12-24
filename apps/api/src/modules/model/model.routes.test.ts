import { eq } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../app.js";
import { config } from "../../config.js";
import { db } from "../../db/index.js";
import { modelSettings } from "../../db/schema.js";
import { LIMITS } from "../../lib/rate-limits.js";
import { openSecret } from "../../lib/secret-box.js";
import { signedInUser, type SignedInUser } from "../../test/user.js";
import { keyCheckOf, saveModelSettings, type CheckKey } from "./model.service.js";

const KEY = "sk-test-0123456789abcdefWXYZ";
const choice = { provider: "deepseek", chatModel: "deepseek-flash" };

/** The provider's answer to the check on save, set by each test; and what it was asked. */
let answer: Awaited<ReturnType<CheckKey>> = { ok: true };
const checked: { provider: string; chat: string; apiKey: string }[] = [];
const checkKey: CheckKey = async (found, apiKey) => {
  checked.push({ provider: found.provider.id, chat: found.chat.id, apiKey });
  return answer;
};

let app: FastifyInstance;
beforeAll(async () => {
  app = await buildApp({ logger: false, checkKey });
});
afterAll(() => app.close());

type User = SignedInUser;
const newUser = () => signedInUser(app);

const save = (user: User, payload: object) =>
  app.inject({ method: "PUT", url: "/api/model", headers: user.headers, payload });
const read = (user: User) => app.inject({ method: "GET", url: "/api/model", headers: user.headers });
const remove = (user: User) => app.inject({ method: "DELETE", url: "/api/model", headers: user.headers });
const stored = (userId: string) => db.select().from(modelSettings).where(eq(modelSettings.userId, userId));

describe("the routes of the user's provider key", () => {
  it("answer nobody without a token", async () => {
    for (const method of ["GET", "PUT", "DELETE"] as const) {
      expect((await app.inject({ method, url: "/api/model", payload: method === "PUT" ? {} : undefined })).statusCode).toBe(401);
    }
  });

  it("offer the catalogue and say nothing is saved, to a user with no key", async () => {
    const res = await read(await newUser());
    expect(res.statusCode).toBe(200);
    expect(res.json().saved).toBeNull();
    expect(res.json().providers.map((p: { id: string }) => p.id)).toEqual(["anthropic", "openai", "google", "mistral", "deepseek"]);
  });

  it("save a key after checking it with the provider, and never give it back", async () => {
    const user = await newUser();
    answer = { ok: true };
    const saved = await save(user, { ...choice, writerModel: "deepseek-v4-pro", apiKey: KEY });
    expect(saved.statusCode).toBe(200);
    expect(checked.at(-1)).toEqual({ provider: "deepseek", chat: "deepseek-flash", apiKey: KEY });
    const expected = { provider: "deepseek", chatModel: "deepseek-flash", writerModel: "deepseek-v4-pro", keyLast4: "WXYZ" };
    expect(saved.json()).toEqual(expected);

    const got = await read(user);
    expect(got.json().saved).toEqual(expected);
    for (const res of [saved, got]) {
      expect(res.body).not.toContain(KEY);
      expect(res.body).not.toContain(KEY.slice(0, -4));
    }
  });

  it("store the key sealed for its user: not the plaintext, and readable only with the master key", async () => {
    const user = await newUser();
    answer = { ok: true };
    await save(user, { ...choice, apiKey: KEY });
    const [row] = await stored(user.id);
    expect(row).toMatchObject({ provider: "deepseek", chatModel: "deepseek-flash", writerModel: null, keyLast4: "WXYZ" });
    expect(JSON.stringify(row)).not.toContain(KEY.slice(0, -4));
    expect(Buffer.from(row!.keySealed, "base64").toString("latin1")).not.toContain(KEY.slice(0, -4));
    expect(openSecret(row!.keySealed, config.llmMasterKey!, user.id)).toBe(KEY);
  });

  it("replace the saved key with a new one", async () => {
    const user = await newUser();
    answer = { ok: true };
    await save(user, { ...choice, apiKey: KEY });
    const again = await save(user, { provider: "mistral", chatModel: "mistral-large-4", apiKey: "another-key-0123456789-abcd" });
    expect(again.json()).toEqual({ provider: "mistral", chatModel: "mistral-large-4", writerModel: null, keyLast4: "abcd" });
    expect(await stored(user.id)).toHaveLength(1);
  });

  it("do not save a key the provider rejects, and say so", async () => {
    const user = await newUser();
    answer = { ok: false, status: 401 };
    const res = await save(user, { ...choice, apiKey: KEY });
    expect(res.statusCode).toBe(400);
    expect(res.json().error).toMatch(/DeepSeek rejected this key/);
    expect(res.body).not.toContain(KEY);
    expect(await stored(user.id)).toHaveLength(0);
  });

  it("do not save when the check fails otherwise, and keep the key saved before", async () => {
    const user = await newUser();
    answer = { ok: true };
    await save(user, { ...choice, apiKey: KEY });

    answer = { ok: false, status: 402 };
    const refused = await save(user, { ...choice, apiKey: "another-key-0123456789-abcd" });
    expect(refused.statusCode).toBe(400);
    expect(refused.json().error).toMatch(/refused the test call \(HTTP 402\)/);

    answer = { ok: false, status: null };
    const unreachable = await save(user, { ...choice, apiKey: "another-key-0123456789-abcd" });
    expect(unreachable.statusCode).toBe(502);
    expect(unreachable.json().error).toMatch(/could not be reached/);

    expect((await read(user)).json().saved.keyLast4).toBe("WXYZ");
  });

  it("reject what is not in the catalogue, and any field they do not know, before calling anyone", async () => {
    answer = { ok: true };
    const calls = checked.length;
    const bodies = [
      { provider: "openrouter", chatModel: "x", apiKey: KEY },
      { provider: "deepseek", chatModel: "gpt-6-luna", apiKey: KEY },
      { ...choice, writerModel: "claude-fable-5-2", apiKey: KEY },
      { ...choice, apiKey: KEY, baseUrl: "http://169.254.169.254/" },
      { ...choice, apiKey: KEY, baseURL: "http://localhost:5432/" },
      { ...choice, apiKey: "short" },
      { ...choice, apiKey: "a key with spaces 0123456789" },
      { ...choice, apiKey: "a-key-with-a-newline\r\nx-injected: 1" },
      { ...choice },
    ];
    for (const payload of bodies) {
      // A user for each body: refused saves count against the per-user limit.
      const user = await newUser();
      const res = await save(user, payload);
      expect(res.statusCode, JSON.stringify(payload)).toBe(400);
      expect(res.body).not.toContain(KEY);
      expect(await stored(user.id)).toHaveLength(0);
    }
    expect(checked).toHaveLength(calls);
  });

  it("keep each user's key to its user: another reads nothing of it and cannot delete it", async () => {
    const [owner, other] = [await newUser(), await newUser()];
    answer = { ok: true };
    await save(owner, { ...choice, apiKey: KEY });

    expect((await read(other)).json().saved).toBeNull();
    expect((await remove(other)).statusCode).toBe(200);
    expect((await read(owner)).json().saved.keyLast4).toBe("WXYZ");

    expect((await remove(owner)).statusCode).toBe(200);
    expect((await read(owner)).json().saved).toBeNull();
    expect(await stored(owner.id)).toHaveLength(0);
  });
});

describe("saving a key on a server with no master key", () => {
  it("is refused, naming the variable, without calling the provider", async () => {
    const user = await newUser();
    const calls = checked.length;
    await expect(saveModelSettings(user.id, { ...choice, apiKey: KEY }, null, checkKey)).rejects.toMatchObject({
      statusCode: 503,
      message: expect.stringMatching(/LLM_MASTER_KEY/),
    });
    expect(checked).toHaveLength(calls);
  });
});

describe("what a failed check says", () => {
  it("tells a rejected key from a refused call and from a provider that did not answer", () => {
    expect(keyCheckOf({ statusCode: 401 })).toEqual({ ok: false, status: 401 });
    expect(keyCheckOf({ statusCode: 429, responseBody: `no credit for ${KEY}` })).toEqual({ ok: false, status: 429 });
    expect(keyCheckOf(new TypeError("fetch failed"))).toEqual({ ok: false, status: null });
  });
});

describe("saving a provider key is limited per user", () => {
  it("refuses the saves of one user past the limit without asking the provider, and serves another user", async () => {
    const user = await newUser();
    answer = { ok: false, status: 401 };
    const before = checked.length;
    const { max } = LIMITS.saveKeyPerUser;
    const got: number[] = [];
    for (let i = 0; i <= max; i++) got.push((await save(user, { ...choice, apiKey: `${KEY}${i}` })).statusCode);
    expect(got.slice(0, max)).not.toContain(429);
    expect(got[max]).toBe(429);
    expect(checked.length).toBe(before + max);

    // Reading and removing are not counted with the saves.
    expect((await read(user)).statusCode).toBe(200);
    expect((await remove(user)).statusCode).toBe(200);
    answer = { ok: true };
    expect((await save(await newUser(), { ...choice, apiKey: KEY })).statusCode).toBe(200);
  });
});

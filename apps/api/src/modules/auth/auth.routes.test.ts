import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import bcrypt from "bcryptjs";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { eq, getTableColumns, is } from "drizzle-orm";
import { PgTable } from "drizzle-orm/pg-core";
import { buildApp } from "../../app.js";
import { db } from "../../db/index.js";
import * as schema from "../../db/schema.js";
import { book, chapter, character, chatTurn, llmCall, modelSettings, note, novelMeta, scene, trial, user } from "../../db/schema.js";
import { signedInUser, TEST_PASSWORD, type SignedInUser } from "../../test/user.js";
import { INSTRUCTIONS_MAX_LENGTH, TERMS_VERSION } from "@ink/shared";
import { LIMITS } from "../../lib/rate-limits.js";

let app: FastifyInstance;
beforeAll(async () => {
  app = await buildApp({ logger: false });
});
afterAll(() => app.close());

const newEmail = () => `${randomUUID()}@test.local`;

/** Each call from an address of its own unless one is given, so the per-address limits never meet. */
let lastAddress = 0;
const post = (path: string, payload: object, remoteAddress = `10.1.${Math.floor(++lastAddress / 250)}.${(lastAddress % 250) + 1}`) =>
  app.inject({ method: "POST", url: `/api/auth/${path}`, payload, remoteAddress });

describe("the Terms a new account accepts", () => {
  it("are recorded on the account, with their version and the time of registering", async () => {
    const email = newEmail();
    const before = Date.now();
    expect((await post("register", { email, password: "correct horse battery" })).statusCode).toBe(200);
    const [saved] = await db.select().from(user).where(eq(user.email, email));
    expect(saved?.termsVersion).toBe(TERMS_VERSION);
    const acceptedAt = Date.parse(saved?.termsAcceptedAt ?? "");
    expect(acceptedAt).toBeGreaterThanOrEqual(before - 1000);
    expect(acceptedAt).toBeLessThanOrEqual(Date.now() + 1000);
  });
});

describe("an email that has an account", () => {
  it("is refused at registration with a 409 that says so, in capitals too", async () => {
    const email = newEmail();
    expect((await post("register", { email, password: "correct horse battery" })).statusCode).toBe(200);
    const res = await post("register", { email: email.toUpperCase(), password: "correct horse battery" });
    expect(res.statusCode).toBe(409);
    expect(res.json().error).toBe("An account with this email already exists");
  });
});

describe("a password at registration", () => {
  it.each([
    ["shorter than 10 characters", "nine-char", /at least 10 characters/],
    ["longer than 72 bytes", "é".repeat(37), /too long/],
    ["one of the most common", "Password123", /choose another/],
  ])("is refused when %s, with the reason", async (_, password, reason) => {
    const res = await post("register", { email: newEmail(), password });
    expect(res.statusCode).toBe(400);
    expect(res.json().error).toMatch(reason);
  });

  it("needs no capitals, digits or symbols, and may be 72 bytes long", async () => {
    for (const password of ["correct horse battery", "x".repeat(72)]) {
      const res = await post("register", { email: newEmail(), password });
      expect(res.statusCode).toBe(200);
      expect(res.json().token).toEqual(expect.any(String));
    }
  });

  it("the demo account's and the scripts' passwords pass the rules", async () => {
    for (const password of ["demo@writing.app", "intruder-password-123", "a-test-password"]) {
      expect((await post("register", { email: newEmail(), password })).statusCode).toBe(200);
    }
  });
});

describe("a login that fails", () => {
  it("answers the same for an email with no account and for a wrong password, after one hash check each", async () => {
    const email = newEmail();
    await post("register", { email, password: "a-test-password" });
    const compare = vi.spyOn(bcrypt, "compare");

    const wrongPassword = await post("login", { email, password: "not-the-password" });
    expect(compare).toHaveBeenCalledTimes(1);
    const noAccount = await post("login", { email: newEmail(), password: "a-test-password" });
    expect(compare).toHaveBeenCalledTimes(2);
    compare.mockRestore();

    expect(wrongPassword.statusCode).toBe(401);
    expect(noAccount.statusCode).toBe(401);
    expect(noAccount.json()).toEqual(wrongPassword.json());
    expect((await post("login", { email, password: "a-test-password" })).statusCode).toBe(200);
  });
});

describe("the rate limits of login and registration", () => {
  // An app of its own: the counts start from zero.
  let limited: FastifyInstance;
  beforeAll(async () => {
    limited = await buildApp({ logger: false });
  });
  afterAll(() => limited.close());

  const ask = (path: string, payload: object, remoteAddress: string, headers: Record<string, string> = {}) =>
    limited.inject({ method: "POST", url: `/api/auth/${path}`, payload, remoteAddress, headers });
  /** Statuses of `count` requests, one after the other. */
  const statuses = async (count: number, request: (i: number) => ReturnType<typeof ask>) => {
    const got: number[] = [];
    for (let i = 0; i < count; i++) got.push((await request(i)).statusCode);
    return got;
  };

  it("refuse the login attempts on one email past the limit, whatever address they come from", async () => {
    const email = newEmail();
    const { max } = LIMITS.loginPerEmail;
    const got = await statuses(max + 1, (i) => ask("login", { email: email.toUpperCase(), password: `guess-number-${i}` }, `10.2.0.${i + 1}`));
    expect(got).toEqual([...Array<number>(max).fill(401), 429]);

    const refused = await ask("login", { email, password: "guess-again" }, "10.2.0.200");
    expect(refused.json().error).toMatch(/^Too many attempts\. Try again in /);
    expect(refused.headers["retry-after"]).toBeDefined();
    // Another account is still served.
    expect((await ask("login", { email: newEmail(), password: "guess-again" }, "10.2.0.201")).statusCode).toBe(401);
  });

  it("refuse the login attempts from one address past the limit, whatever the email", async () => {
    const { max } = LIMITS.loginPerAddress;
    // Bodies with no password: refused as invalid without a hash check, and counted all the same.
    const got = await statuses(max + 1, () => ask("login", { email: newEmail() }, "10.3.0.1"));
    expect(got).toEqual([...Array<number>(max).fill(400), 429]);
    expect((await ask("login", { email: newEmail() }, "10.3.0.2")).statusCode).toBe(400);
  });

  it("count a login whose email is not a string, or is too long, on its address: the email is no key", async () => {
    const { max } = LIMITS.loginPerEmail;
    const tooLong = `${"a".repeat(300)}@test.local`;
    // One over-long email from many addresses: nothing is counted on it.
    const spread = await statuses(max + 1, (i) => ask("login", { email: tooLong, password: "guess" }, `10.5.0.${i + 1}`));
    expect(spread).toEqual(Array<number>(max + 1).fill(400));
    // Many over-long emails from one address, and emails that are not strings: counted on the address.
    const long = await statuses(max + 1, (i) => ask("login", { email: `${i}${tooLong}`, password: "guess" }, "10.5.1.1"));
    expect(long).toEqual([...Array<number>(max).fill(400), 429]);
    const notStrings = await statuses(max + 1, (i) => ask("login", { email: i, password: "guess" }, "10.5.1.2"));
    expect(notStrings).toEqual([...Array<number>(max).fill(400), 429]);
    // What is no key is no account either: registration has the same bound.
    expect((await ask("register", { email: tooLong, password: TEST_PASSWORD }, "10.5.2.1")).statusCode).toBe(400);
  });

  it("refuse the registrations from one address past the limit", async () => {
    const { max } = LIMITS.registerPerAddress;
    const got = await statuses(max + 1, () => ask("register", { email: newEmail(), password: "short" }, "10.4.0.1"));
    expect(got).toEqual([...Array<number>(max).fill(400), 429]);
    expect((await ask("register", { email: newEmail(), password: "short" }, "10.4.0.2")).statusCode).toBe(400);
  });

  it("believe the forwarded-for header from loopback only", async () => {
    const { max } = LIMITS.registerPerAddress;
    const body = { email: "not-an-email", password: "short" };
    // From the proxy on this machine: each forwarded address is a client of its own.
    const proxied = await statuses(max + 1, (i) => ask("register", body, "127.0.0.1", { "x-forwarded-for": `203.0.113.${i + 1}` }));
    expect(proxied).toEqual(Array<number>(max + 1).fill(400));
    // From anywhere else the header is a claim of the client's: one address, one count.
    const direct = await statuses(max + 1, (i) => ask("register", body, "198.51.100.7", { "x-forwarded-for": `203.0.113.${i + 100}` }));
    expect(direct).toEqual([...Array<number>(max).fill(400), 429]);
  });
});

describe("deleting an account", () => {
  /** A user with a row in every table that holds something of theirs; returns the book's id. */
  async function withEverything(owner: SignedInUser): Promise<string> {
    const bookId = randomUUID();
    await db.insert(book).values({ id: bookId, ownerId: owner.id, title: "A book" });
    await db.insert(novelMeta).values({ id: randomUUID(), bookId, plot: "A plot" });
    await db.insert(character).values({ id: randomUUID(), bookId, name: "Ada", orderIndex: 0 });
    await db.insert(note).values({ id: randomUUID(), bookId, orderIndex: 0 });
    const sceneId = randomUUID();
    // One scene in a chapter and one loose: a chapter with scenes goes with the book too.
    const chapterId = randomUUID();
    await db.insert(chapter).values({ id: chapterId, bookId, orderIndex: 0 });
    await db.insert(scene).values([
      { id: sceneId, bookId, chapterId, orderInChapter: 0, chronologicalOrder: 0 },
      { id: randomUUID(), bookId, orderInChapter: 0, chronologicalOrder: 1, status: "proposed", replaces: sceneId },
    ]);
    const turnId = randomUUID();
    await db.insert(chatTurn).values({ id: turnId, bookId, messages: [], usage: { type: "usage", inputTokens: 0, outputTokens: 0, peakInputTokens: 0, contextTokens: 0 } });
    await db.insert(llmCall).values({
      id: randomUUID(), userId: owner.id, bookId, turnId, role: "chat", provider: "p", model: "m",
      system: "", messages: [], responseText: "", toolCalls: [], durationMs: 1,
    });
    await db.insert(modelSettings).values({ userId: owner.id, provider: "p", chatModel: "m", keySealed: "sealed", keyLast4: "WXYZ" });
    await db.insert(trial).values({ userId: owner.id, tokensUsed: 15 });
    return bookId;
  }

  /** Every table of the schema: one added later is counted here without anyone remembering. */
  // But `trialDay`: a day's total of the trial, nobody's row, and it stays when an account goes.
  const tables = Object.entries(schema).flatMap(([name, value]): [string, PgTable][] =>
    is(value, PgTable) && value !== schema.trialDay ? [[name, value]] : [],
  );

  /** How many rows each table of the schema holds of a user and their book. */
  async function rowsOf(userId: string, bookId: string): Promise<Record<string, number>> {
    const counts: Record<string, number> = {};
    for (const [name, table] of tables) {
      const columns = getTableColumns(table);
      const ofUser = columns.userId ?? columns.ownerId;
      const theirs =
        table === user ? eq(user.id, userId) : ofUser ? eq(ofUser, userId) : columns.bookId ? eq(columns.bookId, bookId) : undefined;
      if (!theirs) throw new Error(`${name}: no column says whose rows these are, so they cannot be counted`);
      counts[name] = await db.$count(table, theirs);
    }
    return counts;
  }
  const EVERYTHING = { user: 1, book: 1, novelMeta: 1, chapter: 1, character: 1, note: 1, scene: 2, chatTurn: 1, llmCall: 1, modelSettings: 1, trial: 1 };
  const NOTHING = Object.fromEntries(Object.keys(EVERYTHING).map((table) => [table, 0]));

  const remove = (headers: Record<string, string>, password: string) =>
    app.inject({ method: "POST", url: "/api/auth/delete-account", headers, payload: { password } });

  it("removes every row tied to the user and nothing of another user's", async () => {
    const [leaving, staying] = [await signedInUser(app), await signedInUser(app)];
    const [gone, kept] = [await withEverything(leaving), await withEverything(staying)];
    expect(await rowsOf(leaving.id, gone)).toEqual(EVERYTHING);
    const TEXT = `Present tense, for ${leaving.id}.`;
    for (const { id } of [leaving, staying]) await db.update(user).set({ instructions: TEXT }).where(eq(user.id, id));
    const usersWithText = async () => (await db.select({ id: user.id }).from(user).where(eq(user.instructions, TEXT))).map((u) => u.id);
    expect((await usersWithText()).sort()).toEqual([leaving.id, staying.id].sort());

    const res = await remove(leaving.headers, TEST_PASSWORD);
    expect(res.statusCode).toBe(200);
    expect(await rowsOf(leaving.id, gone)).toEqual(NOTHING);
    // The account's instructions go with the account, and only that account's.
    expect(await usersWithText()).toEqual([staying.id]);
    expect(await rowsOf(staying.id, kept)).toEqual(EVERYTHING);
    // The account is gone for the login too.
    expect((await post("login", { email: leaving.email, password: TEST_PASSWORD })).statusCode).toBe(401);
  });

  it("is refused with a wrong password, and without a token, and nothing is deleted", async () => {
    const owner = await signedInUser(app);
    const bookId = await withEverything(owner);

    const wrong = await remove(owner.headers, "not-the-password");
    // Not a 401: the web logs out on one, and the session is fine.
    expect(wrong.statusCode).toBe(403);
    expect((await remove({}, TEST_PASSWORD)).statusCode).toBe(401);
    expect((await remove(owner.headers, "")).statusCode).toBe(400);
    expect(await rowsOf(owner.id, bookId)).toEqual(EVERYTHING);
  });

  it("limits the password attempts of one user", async () => {
    const owner = await signedInUser(app);
    const { max } = LIMITS.deleteAccountPerUser;
    const got: number[] = [];
    // Empty passwords: refused as invalid without a hash check, and counted all the same.
    for (let i = 0; i <= max; i++) got.push((await remove(owner.headers, "")).statusCode);
    expect(got).toEqual([...Array<number>(max).fill(400), 429]);
    expect((await remove((await signedInUser(app)).headers, "")).statusCode).toBe(400);
  });
});

describe("the account's instructions", () => {
  const read = (headers: Record<string, string>) => app.inject({ method: "GET", url: "/api/auth/instructions", headers });
  /** A save from the version the instructions are at now. */
  const save = async (headers: Record<string, string>, instructions: unknown) => {
    const baseUpdatedAt = (await read(headers)).json<{ updatedAt: string }>().updatedAt;
    return app.inject({ method: "PUT", url: "/api/auth/instructions", headers, payload: { instructions, baseUpdatedAt } });
  };

  it("are empty at first, saved as written, and read back by their owner only", async () => {
    const [ada, bea] = [await signedInUser(app), await signedInUser(app)];
    expect((await read(ada.headers)).json()).toMatchObject({ instructions: "" });

    const text = "Present tense.\n<b>No adverbs</b> & no \"said\".";
    const saved = await save(ada.headers, text);
    expect(saved.statusCode).toBe(200);
    expect(saved.json()).toMatchObject({ instructions: text });
    expect((await read(ada.headers)).json()).toMatchObject({ instructions: text });
    // There is no id to ask with: the token says whose text it is.
    expect((await read(bea.headers)).json()).toMatchObject({ instructions: "" });
    await save(bea.headers, "Past tense.");
    expect((await read(ada.headers)).json()).toMatchObject({ instructions: text });
  });

  it("are refused over 2,000 characters, and what was saved stays", async () => {
    const ada = await signedInUser(app);
    expect((await save(ada.headers, "x".repeat(INSTRUCTIONS_MAX_LENGTH))).statusCode).toBe(200);
    for (const refused of ["x".repeat(INSTRUCTIONS_MAX_LENGTH + 1), 42, undefined]) {
      expect((await save(ada.headers, refused)).statusCode).toBe(400);
    }
    expect((await read(ada.headers)).json()).toMatchObject({ instructions: "x".repeat(2000) });
  });

  it("need a token, to read and to save", async () => {
    expect((await read({})).statusCode).toBe(401);
    expect((await save({}, "Present tense.")).statusCode).toBe(401);
  });
});

// Pitch 37 (#494): the ambience and reading choices follow the account.
describe("the account's preferences", () => {
  const read = (headers: Record<string, string>) => app.inject({ method: "GET", url: "/api/auth/preferences", headers });
  const save = (headers: Record<string, string>, preferences: unknown) =>
    app.inject({ method: "PUT", url: "/api/auth/preferences", headers, payload: preferences as object });
  const CHOSEN = { wallpaper: "harbour", season: "winter", followSeason: false, companion: false, textSize: "large", font: "sans" };

  it("are null at first, saved whole, and read back by their owner only", async () => {
    const [ada, bea] = [await signedInUser(app), await signedInUser(app)];
    expect((await read(ada.headers)).json()).toEqual({ preferences: null });

    const saved = await save(ada.headers, CHOSEN);
    expect(saved.statusCode).toBe(200);
    expect(saved.json()).toEqual({ preferences: CHOSEN });
    expect((await read(ada.headers)).json()).toEqual({ preferences: CHOSEN });
    // There is no id to ask with: the token says whose they are.
    expect((await read(bea.headers)).json()).toEqual({ preferences: null });
  });

  it("refuse a value or a key that is not one of the six, and a choice left out; what was saved stays", async () => {
    const ada = await signedInUser(app);
    await save(ada.headers, CHOSEN);
    const { font: _, ...withoutFont } = CHOSEN;
    for (const refused of [{ ...CHOSEN, wallpaper: "neon" }, { ...CHOSEN, volume: 0.5 }, { ...CHOSEN, followSeason: "yes" }, withoutFont]) {
      expect((await save(ada.headers, refused)).statusCode).toBe(400);
    }
    expect((await read(ada.headers)).json()).toEqual({ preferences: CHOSEN });
  });

  it("need a token, to read and to save", async () => {
    expect((await read({})).statusCode).toBe(401);
    expect((await save({}, CHOSEN)).statusCode).toBe(401);
  });
});

// GitHub issue #183 (29-session-tokens/01).
describe("a token that is over", () => {
  const WITHOUT_A_TOKEN = ["/health", "/api/auth/register", "/api/auth/login"];

  /** Every route that asks for a token, read from the router: one added later is asked too. */
  function routesBehindAToken(): [string, string][] {
    const path: string[] = [];
    return app
      .printRoutes({ commonPrefix: false })
      .split("\n")
      .flatMap((line) => {
        const [, indent, piece, methods] = /^([│ ]*)[├└]── (\S+) \((.+)\)$/.exec(line) ?? [];
        if (indent === undefined || !piece || !methods) return [];
        const depth = indent.length / 4;
        path[depth] = piece;
        const url = path.slice(0, depth + 1).join("");
        return methods
          .split(", ")
          .filter((method) => method !== "HEAD" && method !== "OPTIONS" && url.startsWith("/") && !WITHOUT_A_TOKEN.includes(url))
          .map((method): [string, string] => [method, url]);
      });
  }

  /** The status of every route behind a token, asked with these headers. */
  async function statuses(headers: Record<string, string>): Promise<Record<string, number>> {
    await app.ready();
    const routes = routesBehindAToken();
    // The list is read from a printout: were its shape to change, the test would pass on nothing.
    expect(routes.length).toBeGreaterThan(40);
    expect(routes).toContainEqual(["POST", "/api/agent/chat"]);
    expect(routes).toContainEqual(["POST", "/api/novel/:bookId/scenes/:sceneId/split"]);
    const got: Record<string, number> = {};
    for (const [method, url] of routes) {
      const res = await app.inject({
        method: method as "GET",
        url: url.replace(/:\w+/g, () => randomUUID()),
        headers,
        ...(method === "GET" ? {} : { payload: {} }),
      });
      got[`${method} ${url}`] = res.statusCode;
    }
    return got;
  }
  const refusedEverywhere = (got: Record<string, number>) => Object.fromEntries(Object.keys(got).map((route) => [route, 401]));

  const logout = (headers: Record<string, string>) => app.inject({ method: "POST", url: "/api/auth/logout", headers });
  const me = (headers: Record<string, string>) => app.inject({ method: "GET", url: "/api/auth/me", headers });

  it("is refused with 401 on every route once its account is deleted", async () => {
    const gone = await signedInUser(app);
    expect((await me(gone.headers)).statusCode).toBe(200);
    const res = await app.inject({ method: "POST", url: "/api/auth/delete-account", headers: gone.headers, payload: { password: TEST_PASSWORD } });
    expect(res.statusCode).toBe(200);

    const got = await statuses(gone.headers);
    expect(got).toEqual(refusedEverywhere(got));
  });

  it("is refused with 401 on every route after logout, and the next login gets one that is served", async () => {
    const email = newEmail();
    const first = (await post("register", { email, password: TEST_PASSWORD })).json<{ token: string }>().token;
    const headers = { authorization: `Bearer ${first}` };
    expect((await me(headers)).statusCode).toBe(200);
    expect((await logout(headers)).statusCode).toBe(200);

    const got = await statuses(headers);
    expect(got).toEqual(refusedEverywhere(got));

    const second = (await post("login", { email, password: TEST_PASSWORD })).json<{ token: string }>().token;
    expect((await me({ authorization: `Bearer ${second}` })).statusCode).toBe(200);
    // The old one stays refused.
    expect((await me(headers)).statusCode).toBe(401);
  });

  it("ends with a logout on another device: every token of the account, and no other account's", async () => {
    const email = newEmail();
    await post("register", { email, password: TEST_PASSWORD });
    const login = async () => ({ authorization: `Bearer ${(await post("login", { email, password: TEST_PASSWORD })).json<{ token: string }>().token}` });
    const [here, there, other] = [await login(), await login(), await signedInUser(app)];

    expect((await logout(here)).statusCode).toBe(200);
    expect((await me(there)).statusCode).toBe(401);
    expect((await me(other.headers)).statusCode).toBe(200);
  });

  it("is refused when it names no version: one signed before the versions existed", async () => {
    const who = await signedInUser(app);
    const old = app.jwt.sign({ sub: who.id, email: who.email } as never);
    expect((await me({ authorization: `Bearer ${old}` })).statusCode).toBe(401);
  });

  it("logging out needs a token", async () => {
    expect((await logout({})).statusCode).toBe(401);
  });
});

describe("a change of password", () => {
  const NEW_PASSWORD = "a-newer-test-password";
  type Headers = { authorization?: string };
  const me = (headers: Headers) => app.inject({ method: "GET", url: "/api/auth/me", headers });
  const change = (headers: Headers, payload: object) => app.inject({ method: "POST", url: "/api/auth/change-password", headers, payload });
  /** An account with two tokens, as on two devices. */
  const onTwoDevices = async () => {
    const email = newEmail();
    await post("register", { email, password: TEST_PASSWORD });
    const login = async () => ({ authorization: `Bearer ${(await post("login", { email, password: TEST_PASSWORD })).json<{ token: string }>().token}` });
    return { email, here: await login(), there: await login() };
  };

  it("with the current password: the new one logs in, the old one does not, every other device is logged out and this one is given a token that works", async () => {
    const { email, here, there } = await onTwoDevices();
    const res = await change(here, { currentPassword: TEST_PASSWORD, newPassword: NEW_PASSWORD });
    expect(res.statusCode).toBe(200);
    expect((await me({ authorization: `Bearer ${res.json<{ token: string }>().token}` })).statusCode).toBe(200);
    expect((await me(there)).statusCode).toBe(401);
    expect((await me(here)).statusCode).toBe(401);
    expect((await post("login", { email, password: TEST_PASSWORD })).statusCode).toBe(401);
    expect((await post("login", { email, password: NEW_PASSWORD })).statusCode).toBe(200);
  });

  it("with a wrong current password: 403, and nothing changes", async () => {
    const { email, here, there } = await onTwoDevices();
    const res = await change(here, { currentPassword: "not-the-password", newPassword: NEW_PASSWORD });
    expect(res.statusCode).toBe(403);
    expect((await me(there)).statusCode).toBe(200);
    expect((await post("login", { email, password: TEST_PASSWORD })).statusCode).toBe(200);
    expect((await post("login", { email, password: NEW_PASSWORD })).statusCode).toBe(401);
  });

  it.each([
    ["shorter than 10 characters", "nine-char", /at least 10 characters/],
    ["one of the most common", "Password123", /choose another/],
  ])("refuses a new password %s, with the reason, and keeps the old one", async (_, newPassword, reason) => {
    const { email, here } = await onTwoDevices();
    const res = await change(here, { currentPassword: TEST_PASSWORD, newPassword });
    expect(res.statusCode).toBe(400);
    expect(res.json().error).toMatch(reason);
    expect((await post("login", { email, password: TEST_PASSWORD })).statusCode).toBe(200);
  });

  it("needs a token, and stops the guesses of whoever holds one", async () => {
    expect((await change({}, { currentPassword: TEST_PASSWORD, newPassword: NEW_PASSWORD })).statusCode).toBe(401);
    const { here } = await onTwoDevices();
    const guesses = [];
    for (let i = 0; i <= LIMITS.changePasswordPerUser.max; i++) guesses.push((await change(here, { currentPassword: `wrong-guess-${i}`, newPassword: NEW_PASSWORD })).statusCode);
    expect(guesses).toEqual([...Array<number>(LIMITS.changePasswordPerUser.max).fill(403), 429]);
  });
});

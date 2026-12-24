import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { asc, eq } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { ChapterChange, Scene } from "@ink/shared";
import { buildApp } from "./app.js";
import { config } from "./config.js";
import { db } from "./db/index.js";
import { book, chapter, character, chatTurn, modelSettings, note, novelMeta, scene, user } from "./db/schema.js";
import { sealSecret } from "./lib/secret-box.js";
import { mockLLM, says } from "./test/mock-llm.js";
import { signedInUser, TEST_PASSWORD, type SignedInUser } from "./test/user.js";
import { createAgentTools } from "./engine/agent.tools.js";
import { openBookStore } from "./modules/agent/book-store.js";
import { TurnUsage } from "./engine/turn.js";

// A user reaches only what is theirs (GitHub issue #81, 07-deploy/10). Two
// accounts, each with a full book; every request below is the intruder's, and
// after each one the victim's rows are read back whole and compared.

interface Account extends SignedInUser {
  bookId: string;
  sceneId: string;
  secondSceneId: string;
  proposalId: string;
  /** The book's one chapter: the second scene is in it, the first and the proposal are loose. */
  chapterId: string;
  noteId: string;
  characterId: string;
  turnId: string;
}

let app: FastifyInstance;
let victim: Account;
let intruder: Account;
let baseline: unknown;
/** How many times a model was asked for: no request of the intruder's may reach one on the victim's book. */
let modelsBuilt = 0;

type Body = Record<string, unknown>;
const USAGE = { type: "usage" as const, inputTokens: 0, outputTokens: 0, peakInputTokens: 0, contextTokens: 0 };

async function account(): Promise<Account> {
  const who = await signedInUser(app);
  const post = async <T>(url: string, payload: Body): Promise<T> => {
    const res = await app.inject({ method: "POST", url, headers: who.headers, payload });
    expect(res.statusCode, `${url}: ${res.body}`).toBe(200);
    return res.json<T>();
  };
  const { id: bookId } = await post<{ id: string }>("/api/books", { title: "A book" });
  const n = `/api/novel/${bookId}`;
  await app.inject({ method: "PATCH", url: `${n}/meta`, headers: who.headers, payload: { plot: "A plot", instructions: "Book rules", baseUpdatedAt: null } });
  await db.update(user).set({ instructions: "Account rules" }).where(eq(user.id, who.id));
  const first = await post<Scene>(`${n}/scenes`, { title: "One", content: "The harbour at dawn." });
  const second = await post<Scene>(`${n}/scenes`, { title: "Two", content: "The harbour at dusk." });
  const [proposal] = await post<Scene[]>(`${n}/scenes/propose`, { scenes: [{ title: "Proposed", replaces: first.id }] });
  const { chapters } = await post<ChapterChange>(`${n}/chapters`, { title: "A chapter", fromSceneId: second.id });
  const aNote = await post<{ id: string }>(`${n}/notes`, { title: "A note", content: "Private" });
  const aCharacter = await post<{ id: string }>(`${n}/characters`, { name: "Ada" });
  const turnId = randomUUID();
  await db.insert(chatTurn).values({ id: turnId, bookId, messages: [{ role: "user", content: "A private question" }], usage: USAGE });
  await db.insert(modelSettings).values({
    userId: who.id,
    provider: "deepseek",
    chatModel: "deepseek-flash",
    keySealed: sealSecret("sk-test-0123456789abcdef", config.llmMasterKey!, who.id),
    keyLast4: who.id.slice(-4),
  });
  return {
    ...who,
    bookId,
    sceneId: first.id,
    secondSceneId: second.id,
    proposalId: proposal!.id,
    chapterId: chapters[0]!.id,
    noteId: aNote.id,
    characterId: aCharacter.id,
    turnId,
  };
}

/** Every row of an account, as it stands in the database. */
async function everythingOf(a: Account): Promise<unknown> {
  return {
    user: await db.select().from(user).where(eq(user.id, a.id)),
    books: await db.select().from(book).where(eq(book.ownerId, a.id)),
    meta: await db.select().from(novelMeta).where(eq(novelMeta.bookId, a.bookId)),
    chapters: await db.select().from(chapter).where(eq(chapter.bookId, a.bookId)).orderBy(asc(chapter.id)),
    scenes: await db.select().from(scene).where(eq(scene.bookId, a.bookId)).orderBy(asc(scene.id)),
    notes: await db.select().from(note).where(eq(note.bookId, a.bookId)).orderBy(asc(note.id)),
    characters: await db.select().from(character).where(eq(character.bookId, a.bookId)).orderBy(asc(character.id)),
    turns: await db.select().from(chatTurn).where(eq(chatTurn.bookId, a.bookId)),
    key: await db.select().from(modelSettings).where(eq(modelSettings.userId, a.id)),
  };
}

beforeAll(async () => {
  app = await buildApp({
    logger: false,
    trial: null,
    envLLM: () => {
      modelsBuilt += 1;
      return mockLLM({ chat: { doStream: says("never said") } });
    },
  });
  victim = await account();
  intruder = await account();
  baseline = await everythingOf(victim);
});
afterAll(() => app.close());

/**
 * The version a save must name (`Versioned`), read from the row the url ends
 * on: the true one, which the intruder could not know, so that no refusal
 * below is the version's doing.
 */
async function versionAt(url: string): Promise<string> {
  const id = url.split("/").at(-1)!;
  const [row] = url.endsWith("/meta")
    ? await db.select({ at: novelMeta.updatedAt }).from(novelMeta).where(eq(novelMeta.bookId, url.split("/").at(-2)!))
    : url.includes("/characters/")
      ? await db.select({ at: character.updatedAt }).from(character).where(eq(character.id, id))
      : url.includes("/notes/")
        ? await db.select({ at: note.updatedAt }).from(note).where(eq(note.id, id))
        : url.includes("/scenes/")
          ? await db.select({ at: scene.updatedAt }).from(scene).where(eq(scene.id, id))
          : await db.select({ at: user.instructionsUpdatedAt }).from(user).where(eq(user.id, intruder.id));
  return row?.at ?? "none";
}

/** One request of the intruder's: the status it got and what the answer said. */
async function asIntruder(method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE", url: string, body?: Body) {
  const payload = body && (method === "PATCH" || method === "PUT") ? { ...body, baseUpdatedAt: await versionAt(url) } : body;
  const res = await app.inject({ method, url: `/api${url}`, headers: intruder.headers, ...(payload ? { payload } : {}) });
  return { status: res.statusCode, body: res.body };
}

/** Nothing of the victim's is in an answer, and nothing of theirs changed. */
async function expectUntouched(body: string): Promise<void> {
  for (const id of [victim.id, victim.bookId, victim.sceneId, victim.proposalId, victim.chapterId, victim.noteId, victim.characterId, victim.turnId]) {
    expect(body).not.toContain(id);
  }
  expect(await everythingOf(victim)).toEqual(baseline);
}

const TWO_PARTS = { scenes: [{ title: "a", content: "a" }, { title: "b", content: "b" }] };

describe("the victim's book id, in the intruder's request", () => {
  const cases: [method: "GET" | "POST" | "PATCH" | "DELETE", path: (v: Account) => string, body?: (v: Account) => Body][] = [
    ["PATCH", (v) => `/books/${v.bookId}`, () => ({ title: "stolen" })],
    ["DELETE", (v) => `/books/${v.bookId}`],
    ["POST", (v) => `/books/${v.bookId}/import`, () => ({ plot: "stolen", framework: "none", characters: [], notes: [], scenes: [{ title: "s", content: "c", category: "other", beat: null }] })],
    ["GET", (v) => `/novel/${v.bookId}/meta`],
    ["PATCH", (v) => `/novel/${v.bookId}/meta`, () => ({ plot: "stolen", instructions: "stolen" })],
    ["GET", (v) => `/novel/${v.bookId}/characters`],
    ["POST", (v) => `/novel/${v.bookId}/characters`, () => ({ name: "intruder" })],
    ["PATCH", (v) => `/novel/${v.bookId}/characters/${v.characterId}`, () => ({ name: "stolen" })],
    ["DELETE", (v) => `/novel/${v.bookId}/characters/${v.characterId}`],
    ["POST", (v) => `/novel/${v.bookId}/characters/reorder`, (v) => ({ ids: [v.characterId] })],
    ["GET", (v) => `/novel/${v.bookId}/notes`],
    ["POST", (v) => `/novel/${v.bookId}/notes`, () => ({ title: "intruder", content: "" })],
    ["PATCH", (v) => `/novel/${v.bookId}/notes/${v.noteId}`, () => ({ title: "stolen" })],
    ["DELETE", (v) => `/novel/${v.bookId}/notes/${v.noteId}`],
    ["POST", (v) => `/novel/${v.bookId}/notes/reorder`, (v) => ({ ids: [v.noteId] })],
    ["GET", (v) => `/novel/${v.bookId}/scenes`],
    ["GET", (v) => `/novel/${v.bookId}/scenes/search?q=harbour`],
    ["POST", (v) => `/novel/${v.bookId}/scenes`, () => ({ title: "intruder" })],
    ["PATCH", (v) => `/novel/${v.bookId}/scenes/${v.sceneId}`, () => ({ title: "stolen" })],
    ["DELETE", (v) => `/novel/${v.bookId}/scenes/${v.sceneId}`],
    ["POST", (v) => `/novel/${v.bookId}/scenes/${v.sceneId}/split`, () => TWO_PARTS],
    ["POST", (v) => `/novel/${v.bookId}/scenes/propose`, (v) => ({ scenes: [{ title: "intruder", replaces: v.sceneId }] })],
    ["POST", (v) => `/novel/${v.bookId}/scenes/accept`, (v) => ({ ids: [v.proposalId] })],
    ["POST", (v) => `/novel/${v.bookId}/scenes/discard`, (v) => ({ ids: [v.proposalId] })],
    ["POST", (v) => `/novel/${v.bookId}/scenes/reorder`, (v) => ({ ids: [v.secondSceneId, v.proposalId, v.sceneId] })],
    ["POST", (v) => `/novel/${v.bookId}/scenes/${v.sceneId}/move`, (v) => ({ chapterId: v.chapterId, afterSceneId: null })],
    ["GET", (v) => `/novel/${v.bookId}/chapters`],
    ["POST", (v) => `/novel/${v.bookId}/chapters`, () => ({ title: "intruder" })],
    ["POST", (v) => `/novel/${v.bookId}/chapters`, (v) => ({ fromSceneId: v.sceneId })],
    ["PATCH", (v) => `/novel/${v.bookId}/chapters/${v.chapterId}`, () => ({ title: "stolen", kind: "epilogue" })],
    ["DELETE", (v) => `/novel/${v.bookId}/chapters/${v.chapterId}`],
    ["POST", (v) => `/novel/${v.bookId}/chapters/reorder`, (v) => ({ ids: [v.chapterId] })],
    ["POST", () => "/agent/chat", (v) => ({ bookId: v.bookId, message: "Read me scene 1" })],
    ["GET", (v) => `/agent/history?bookId=${v.bookId}`],
    ["DELETE", (v) => `/agent/history?bookId=${v.bookId}`],
    ["PATCH", (v) => `/agent/history/${v.turnId}/proposals/c1`, (v) => ({ bookId: v.bookId, state: "applied" })],
    ["POST", () => "/agent/stop", (v) => ({ bookId: v.bookId })],
  ];

  it.each(cases)("%s %s is a 404 and changes nothing", async (method, path, body) => {
    const { status, body: answer } = await asIntruder(method, path(victim), body?.(victim));
    expect(status).toBe(404);
    expect(modelsBuilt).toBe(0);
    await expectUntouched(answer);
  });

  // A route added later is not left out of the list above without this test failing.
  it("is tried on every route of the books, the novel and the chat, but the three that take no book", () => {
    const declared = (file: string, prefix: string) =>
      [...readFileSync(new URL(file, import.meta.url), "utf8").matchAll(/app\.(get|post|put|patch|delete)\(\s*"([^"]*)"/g)].map(
        ([, method, path]) => `${method!.toUpperCase()} ${prefix}${path === "/" ? "" : path}`,
      );
    const routes = [
      ...declared("./modules/books/books.routes.ts", "/books"),
      ...declared("./modules/novel/novel.routes.ts", "/novel"),
      ...declared("./modules/agent/agent.routes.ts", "/agent"),
    ].filter((route) => !["GET /books", "POST /books", "GET /agent/model"].includes(route));
    const tried = cases.map(([method, path]) => `${method} ${path(victim).split("?")[0]}`);
    const untried = routes.filter((route) => {
      const shape = new RegExp(`^${route.replace(/:\w+/g, "[^/]+")}$`);
      return !tried.some((attempt) => shape.test(attempt));
    });
    expect(routes.length).toBeGreaterThan(30);
    expect(untried).toEqual([]);
  });
});

describe("the intruder's own book id, with an id of the victim's inside", () => {
  // Owning the book in the path says nothing about the child: each one is
  // checked against that book. A delete of what is not there may answer 200:
  // what counts is that nothing of the victim's is read or changed.
  const cases: [name: string, method: "POST" | "PATCH" | "DELETE", path: (i: Account, v: Account) => string, body: ((i: Account, v: Account) => Body) | undefined, refused: number[]][] = [
    ["a character to change", "PATCH", (i, v) => `/novel/${i.bookId}/characters/${v.characterId}`, () => ({ name: "stolen" }), [404]],
    ["a character to delete", "DELETE", (i, v) => `/novel/${i.bookId}/characters/${v.characterId}`, undefined, [200, 404]],
    ["a character in a reorder", "POST", (i) => `/novel/${i.bookId}/characters/reorder`, (_i, v) => ({ ids: [v.characterId] }), [400]],
    ["a note to change", "PATCH", (i, v) => `/novel/${i.bookId}/notes/${v.noteId}`, () => ({ content: "stolen" }), [404]],
    ["a note to delete", "DELETE", (i, v) => `/novel/${i.bookId}/notes/${v.noteId}`, undefined, [200, 404]],
    ["a note in a reorder", "POST", (i) => `/novel/${i.bookId}/notes/reorder`, (_i, v) => ({ ids: [v.noteId] }), [400]],
    ["a scene to change", "PATCH", (i, v) => `/novel/${i.bookId}/scenes/${v.sceneId}`, () => ({ content: "stolen" }), [404]],
    ["a chapter to rename", "PATCH", (i, v) => `/novel/${i.bookId}/chapters/${v.chapterId}`, () => ({ title: "stolen", kind: "epilogue" }), [404]],
    ["a chapter to delete", "DELETE", (i, v) => `/novel/${i.bookId}/chapters/${v.chapterId}`, undefined, [404]],
    ["a chapter in a reorder", "POST", (i) => `/novel/${i.bookId}/chapters/reorder`, (_i, v) => ({ ids: [v.chapterId] }), [400]],
    ["a chapter to move one's own scene into", "POST", (i) => `/novel/${i.bookId}/scenes/${i.sceneId}/move`, (_i, v) => ({ chapterId: v.chapterId, afterSceneId: null }), [404]],
    ["a scene to start a chapter at", "POST", (i) => `/novel/${i.bookId}/chapters`, (_i, v) => ({ fromSceneId: v.sceneId }), [404]],
    ["a scene to move one's own after", "POST", (i) => `/novel/${i.bookId}/scenes/${i.sceneId}/move`, (_i, v) => ({ chapterId: null, afterSceneId: v.sceneId }), [404]],
    ["a scene to move among one's loose scenes", "POST", (i, v) => `/novel/${i.bookId}/scenes/${v.sceneId}/move`, () => ({ chapterId: null, afterSceneId: null }), [404]],
    ["a scene to move into one's own chapter", "POST", (i, v) => `/novel/${i.bookId}/scenes/${v.secondSceneId}/move`, (i) => ({ chapterId: i.chapterId, afterSceneId: i.secondSceneId }), [404]],
    ["a scene to delete", "DELETE", (i, v) => `/novel/${i.bookId}/scenes/${v.sceneId}`, undefined, [200, 404]],
    ["a scene to split", "POST", (i, v) => `/novel/${i.bookId}/scenes/${v.sceneId}/split`, () => TWO_PARTS, [404]],
    ["a scene to create one after", "POST", (i) => `/novel/${i.bookId}/scenes`, (_i, v) => ({ title: "x", afterSceneId: v.sceneId }), [404]],
    ["a scene to propose a replacement for", "POST", (i) => `/novel/${i.bookId}/scenes/propose`, (_i, v) => ({ scenes: [{ title: "x", replaces: v.sceneId }] }), [404]],
    ["a scene to propose one after", "POST", (i) => `/novel/${i.bookId}/scenes/propose`, (_i, v) => ({ scenes: [{ title: "x", afterSceneId: v.sceneId }] }), [404]],
    ["a proposal to accept", "POST", (i) => `/novel/${i.bookId}/scenes/accept`, (_i, v) => ({ ids: [v.proposalId] }), [404]],
    ["a proposal to accept beside one's own", "POST", (i) => `/novel/${i.bookId}/scenes/accept`, (i, v) => ({ ids: [i.proposalId, v.proposalId] }), [404]],
    ["a scene to accept as if a proposal", "POST", (i) => `/novel/${i.bookId}/scenes/accept`, (_i, v) => ({ ids: [v.sceneId] }), [404]],
    ["a proposal to discard", "POST", (i) => `/novel/${i.bookId}/scenes/discard`, (_i, v) => ({ ids: [v.proposalId] }), [404]],
    ["the scenes of a reorder", "POST", (i) => `/novel/${i.bookId}/scenes/reorder`, (_i, v) => ({ ids: [v.secondSceneId, v.proposalId, v.sceneId] }), [400]],
    ["a scene beside one's own in a reorder", "POST", (i) => `/novel/${i.bookId}/scenes/reorder`, (i, v) => ({ ids: [i.sceneId, i.proposalId, v.secondSceneId] }), [400]],
    ["a chat turn's card to decide", "PATCH", (_i, v) => `/agent/history/${v.turnId}/proposals/c1`, (i) => ({ bookId: i.bookId, state: "applied" }), [404]],
  ];

  it.each(cases)("%s: refused, and the victim's rows stay as they were", async (_name, method, path, body, refused) => {
    const mine = await everythingOf(intruder);
    const { status, body: answer } = await asIntruder(method, path(intruder, victim), body?.(intruder, victim));
    expect(refused).toContain(status);
    await expectUntouched(answer);
    // A refusal is whole: the intruder's own book is not half changed either.
    if (status !== 200) expect(await everythingOf(intruder)).toEqual(mine);
  });
});

describe("a scene's chapter, written past every service", () => {
  // The composite foreign key (chapter_id, book_id): the rule holds in the
  // database, whatever a service forgets to check.
  it("cannot be a chapter of another book: the database refuses the row", async () => {
    const mine = await everythingOf(intruder);
    await expect(
      db.update(scene).set({ chapterId: victim.chapterId, orderInChapter: 9 }).where(eq(scene.id, intruder.sceneId)),
    ).rejects.toHaveProperty("cause.message", expect.stringMatching(/scene_chapter_id_book_id_chapter_id_book_id_fk/));
    await expect(
      db.insert(scene).values({ id: randomUUID(), bookId: intruder.bookId, chapterId: victim.chapterId, orderInChapter: 9, chronologicalOrder: 9 }),
    ).rejects.toHaveProperty("cause.message", expect.stringMatching(/scene_chapter_id_book_id_chapter_id_book_id_fk/));
    // The same write with a chapter of the scene's own book lands.
    await db.update(scene).set({ chapterId: intruder.chapterId, orderInChapter: 1 }).where(eq(scene.id, intruder.sceneId));
    await db.update(scene).set({ chapterId: null, orderInChapter: 0 }).where(eq(scene.id, intruder.sceneId));
    expect(await everythingOf(intruder)).toEqual(mine);
    expect(await everythingOf(victim)).toEqual(baseline);
  });
});

describe("what belongs to the account, where no id is sent", () => {
  it("lists only the caller's books", async () => {
    const { body } = await asIntruder("GET", "/books");
    expect(body).toContain(intruder.bookId);
    await expectUntouched(body);
  });

  it("answers /auth/me and the instructions with the caller's own", async () => {
    expect((await asIntruder("GET", "/auth/me")).body).toContain(intruder.id);
    await asIntruder("PUT", "/auth/instructions", { instructions: "the intruder's" });
    await expectUntouched((await asIntruder("GET", "/auth/me")).body);
  });

  it("shows, replaces and removes only the caller's provider key", async () => {
    const shown = await asIntruder("GET", "/model");
    expect(shown.body).toContain(intruder.id.slice(-4));
    expect(shown.body).not.toContain(victim.id.slice(-4));
    await asIntruder("DELETE", "/model");
    expect(await db.select().from(modelSettings).where(eq(modelSettings.userId, intruder.id))).toEqual([]);
    await expectUntouched(shown.body);
  });

  it("opens a key only under the account it was sealed for", async () => {
    // The victim's sealed key copied onto the intruder's row, as a write to the
    // database would: the user id is authenticated data, so it does not open.
    const [theirs] = await db.select().from(modelSettings).where(eq(modelSettings.userId, victim.id));
    await db.insert(modelSettings).values({ ...theirs!, userId: intruder.id });
    const res = await app.inject({ method: "POST", url: "/api/agent/chat", headers: intruder.headers, payload: { bookId: intruder.bookId, message: "hi" } });
    expect(res.body).toMatch(/can no longer be read/);
    await db.delete(modelSettings).where(eq(modelSettings.userId, intruder.id));
  });

  it("refuses a token signed with another secret, and one with no signature", async () => {
    const payload = Buffer.from(JSON.stringify({ sub: victim.id, email: victim.email })).toString("base64url");
    const unsigned = `${Buffer.from('{"alg":"none","typ":"JWT"}').toString("base64url")}.${payload}.`;
    const [header, , signature] = intruder.headers.authorization.slice("Bearer ".length).split(".");
    for (const token of [unsigned, `${header}.${payload}.${signature}`]) {
      const res = await app.inject({ method: "GET", url: `/api/novel/${victim.bookId}/scenes`, headers: { authorization: `Bearer ${token}` } });
      expect(res.statusCode).toBe(401);
    }
  });

  // Last: it removes the intruder.
  it("deletes the caller's account and books, and nobody else's", async () => {
    const { status } = await asIntruder("POST", "/auth/delete-account", { password: TEST_PASSWORD });
    expect(status).toBe(200);
    expect(await db.select().from(book).where(eq(book.ownerId, intruder.id))).toEqual([]);
    expect(await everythingOf(victim)).toEqual(baseline);
  });
});

describe("what the chat model can ask of a tool", () => {
  // A scene's id comes from the model and is looked up among the scenes of the turn's book only
  // (`sceneByHandle`; another book's id refused: `agent.turn.test.ts`), a chapter's among its chapters
  // (`chapterByHandle`; refused: `agent.moves.test.ts`), a note's among its notes (`noteByHandle`), a character's among its characters
  // (`characterByHandle`; another book's refused by the store too: `book-store.writes.test.ts`). A new id field must be resolved the same way.
  it("is a scene or a chapter by an id resolved inside the turn's book: no tool takes any other id", async () => {
    const llm = mockLLM();
    const tools = createAgentTools({
      store: await openBookStore(victim.id, victim.bookId),
      history: [],
      usage: new TurnUsage(),
      signal: new AbortController().signal,
      emit: () => {},
      failed: () => {},
      llm: { ...llm, reviewer: llm.writer, summary: llm.writer },
      instructions: { account: "", book: "" },
      notesRead: new Set(),
    });
    for (const [name, tool] of Object.entries(tools)) {
      const schema: unknown = tool.inputSchema;
      if (!(schema instanceof z.ZodObject)) throw new Error(`${name}: its input is not an object schema`);
      const fields = Object.keys(schema.shape);
      expect(fields.filter((f) => /ids?$/i.test(f) && !["sceneIds", "noteIds", "noteId", "characterId", "afterSceneId", "beforeSceneId", "chapterId", "beforeChapterId", "afterChapterId"].includes(f)), name).toEqual([]);
    }
  });
});

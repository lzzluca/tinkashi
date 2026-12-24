import { eq } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  BOOK_INSTRUCTIONS_MAX_LENGTH,
  bookChapters,
  type AgentStreamEvent,
  type BookImportInto,
  type ChapterChange,
  type ChapterRow,
  type Character,
  type ImportResult,
  type Note,
  type NovelMeta,
  type Scene,
} from "@ink/shared";
import { buildApp } from "../../app.js";
import { db } from "../../db/index.js";
import { scene as sceneTable } from "../../db/schema.js";
import { mockLLM } from "../../test/mock-llm.js";
import { signedInUser, type SignedInUser } from "../../test/user.js";
import { agentChat, type AgentLog } from "../agent/agent.service.js";

/**
 * The one import: a folder into a book the user owns, asked about before it
 * writes over anything (GitHub issue #322, 34-import-into-book/01).
 */

let app: FastifyInstance;
beforeAll(async () => {
  app = await buildApp({ logger: false });
});
afterAll(() => app.close());

interface TestBook {
  user: SignedInUser;
  id: string;
}

const scene = (title: string, content = "", more: object = {}) => ({ title, content, category: "other" as const, beat: null, ...more });
const folder = (data: Partial<BookImportInto> = {}) => ({ plot: "", framework: "none", characters: [], notes: [], scenes: [], ...data });

async function newBook(): Promise<TestBook> {
  const user = await signedInUser(app);
  const res = await app.inject({ method: "POST", url: "/api/books", headers: user.headers, payload: { title: "A book" } });
  return { user, id: res.json<{ id: string }>().id };
}

const send = (book: TestBook, method: "GET" | "POST" | "PATCH", path: string, payload?: object) =>
  app.inject({ method, url: `/api/novel/${book.id}${path}`, headers: book.user.headers, ...(payload ? { payload } : {}) });
const importing = (book: TestBook, payload: object) =>
  app.inject({ method: "POST", url: `/api/books/${book.id}/import`, headers: book.user.headers, payload });
async function imported(book: TestBook, data: Partial<BookImportInto>): Promise<ImportResult> {
  const res = await importing(book, folder(data));
  expect(res.statusCode, res.body).toBe(200);
  return res.json<ImportResult>();
}

const read = async <T>(book: TestBook, path: string): Promise<T> => (await send(book, "GET", path)).json<T>();
const scenesOf = (book: TestBook) => read<Scene[]>(book, "/scenes");

/** The book as the timeline shows it: "label|title: scenes", the loose scenes under "-". */
async function outline(book: TestBook): Promise<string[]> {
  const [chapters, scenes] = [await read<ChapterRow[]>(book, "/chapters"), await scenesOf(book)];
  expect(chapters.map((c) => c.orderIndex)).toEqual(chapters.map((_, i) => i));
  for (const chapterId of [null, ...chapters.map((c) => c.id)]) {
    const places = scenes.filter((s) => s.chapterId === chapterId).map((s) => s.orderInChapter);
    expect(places).toEqual(places.map((_, i) => i));
  }
  const { loose, chapters: listed } = bookChapters(chapters, scenes);
  const titles = (list: Scene[]) => list.map((s) => s.title).join(",");
  return [
    ...(loose.length > 0 ? [`-: ${titles(loose)}`] : []),
    ...listed.map((c) => `${c.label}${c.title ? `|${c.title}` : ""}: ${titles(c.scenes)}`),
  ];
}

/** A book with a loose scene, a chapter "One" of two scenes, a note, a character, a plot and instructions. */
async function fullBook(): Promise<TestBook & { ferry: Scene }> {
  const book = await newBook();
  const post = async <T>(path: string, payload: object) => (await send(book, "POST", path, payload)).json<T>();
  await send(book, "PATCH", "/meta", { plot: "My plot", instructions: "My rules", baseUpdatedAt: null });
  await post("/scenes", { title: "Opening", content: "It rains." });
  const ferry = await post<Scene>("/scenes", { title: "The ferry", content: "Elena waits.", category: "clue", beat: "Catalyst" });
  await post("/scenes", { title: "The quay", content: "Nobody." });
  await post<ChapterChange>("/chapters", { title: "One", fromSceneId: ferry.id });
  await post("/notes", { title: "Ideas", content: "One." });
  await post("/characters", { name: "Ada", description: "Tall.", role: "lead" });
  return { ...book, ferry: (await scenesOf(book)).find((s) => s.id === ferry.id)! };
}

describe("an import into an empty book", () => {
  it("gives the book the folder holds: its chapters as rows, every order from zero", async () => {
    const book = await newBook();
    const result = await imported(book, {
      plot: "A plot",
      instructions: "Short sentences.",
      framework: "three_acts",
      characters: [{ name: "Ada", description: "Tall.", role: "lead" }, { name: "Bo", description: "", role: "" }],
      notes: [{ title: "Ideas", content: "One." }, { title: "More", content: "Two." }],
      scenes: [
        scene("a", "A.", { chapterTitle: "Lost" }),
        scene("b", "B.", { chapterKind: "prologue", chapterTitle: " Before " }),
        scene("c", "C.", { chapterKind: "chapter" }),
        scene("d", "D."),
      ],
    });
    expect(result).toEqual({ status: "done", added: 10, replaced: 0, skipped: 0 });

    expect(await outline(book)).toEqual(["-: a", "Prologue|Before: b", "Chapter 1: c,d"]);
    const scenes = await scenesOf(book);
    expect(scenes.map((s) => [s.title, s.chronologicalOrder, s.status])).toEqual([["a", 0, "accepted"], ["b", 1, "accepted"], ["c", 2, "accepted"], ["d", 3, "accepted"]]);
    expect(await read<NovelMeta>(book, "/meta")).toMatchObject({ plot: "A plot", instructions: "Short sentences.", framework: "three_acts" });
    expect((await read<Note[]>(book, "/notes")).map((n) => [n.title, n.orderIndex])).toEqual([["Ideas", 0], ["More", 1]]);
    expect((await read<Character[]>(book, "/characters")).map((c) => [c.name, c.role, c.orderIndex])).toEqual([["Ada", "lead", 0], ["Bo", "", 1]]);
  });

  it("takes the instructions up to the limit of the book's field and refuses past it, as a save of them is", async () => {
    const book = await newBook();
    expect((await importing(book, folder({ instructions: "x".repeat(BOOK_INSTRUCTIONS_MAX_LENGTH + 1) }))).statusCode).toBe(400);
    expect((await importing(book, folder({ instructions: "x".repeat(BOOK_INSTRUCTIONS_MAX_LENGTH) }))).statusCode).toBe(200);
    // Left out by the folder: none.
    expect((await importing(await newBook(), folder())).statusCode).toBe(200);
  });

  it("the same folder a second time adds nothing", async () => {
    const book = await newBook();
    const data = { plot: "A plot", scenes: [scene("a", "A.", { chapterKind: "chapter" as const, chapterTitle: "One" })], notes: [{ title: "Ideas", content: "One." }] };
    await imported(book, data);
    expect(await imported(book, data)).toEqual({ status: "done", added: 0, replaced: 0, skipped: 0 });
    expect(await outline(book)).toEqual(["Chapter 1|One: a"]);
  });
});

describe("an import into a full book", () => {
  it("appends: loose scenes after the last loose one, a chapter of the book joined at its end, a new one after the last", async () => {
    const book = await fullBook();
    const result = await imported(book, {
      // Ignored: the book has scenes, so its framework stays.
      framework: "three_acts",
      characters: [{ name: "Bo", description: "", role: "" }],
      notes: [{ title: "More", content: "Two." }],
      scenes: [
        scene("New loose", "L."),
        scene("The ferry", "Elena waits.", { chapterKind: "chapter", chapterTitle: "one" }),
        scene("Joined", "J."),
        scene("Later", "X.", { chapterKind: "chapter", chapterTitle: "Two" }),
      ],
    });
    expect(result).toEqual({ status: "done", added: 5, replaced: 0, skipped: 0 });
    expect(await outline(book)).toEqual(["-: Opening,New loose", "Chapter 1|One: The ferry,The quay,Joined", "Chapter 2|Two: Later"]);

    const scenes = await scenesOf(book);
    const chronological = (title: string) => scenes.find((s) => s.title === title)!.chronologicalOrder;
    expect(["New loose", "Joined", "Later"].map(chronological)).toEqual([3, 4, 5]);
    expect((await read<Note[]>(book, "/notes")).map((n) => [n.title, n.orderIndex])).toEqual([["Ideas", 0], ["More", 1]]);
    expect((await read<Character[]>(book, "/characters")).map((c) => [c.name, c.orderIndex])).toEqual([["Ada", 0], ["Bo", 1]]);
    expect(await read<NovelMeta>(book, "/meta")).toMatchObject({ plot: "My plot", instructions: "My rules", framework: "none" });
  });

  it("asks before it writes over anything, and writes nothing until every conflict has a choice", async () => {
    const book = await fullBook();
    const before = [await scenesOf(book), await read(book, "/notes"), await read(book, "/characters"), await read(book, "/meta")];
    const data = {
      plot: "Their plot",
      scenes: [scene("the ferry", "Elena leaves."), scene("Brand new", "N."), scene("Opening", "It rains.")],
      notes: [{ title: "Ideas", content: "Two." }],
    };
    const conflicts = [{ kind: "scene", title: "the ferry" }, { kind: "note", title: "Ideas" }, { kind: "plot", title: "" }];
    const same = [{ kind: "scene", title: "Opening" }];
    expect(await imported(book, data)).toEqual({ status: "ask", conflicts, same });
    // One answer of three is not every answer.
    expect(await imported(book, { ...data, choices: { "scene:the ferry": "skip" } })).toEqual({ status: "ask", conflicts, same });
    expect([await scenesOf(book), await read(book, "/notes"), await read(book, "/characters"), await read(book, "/meta")]).toEqual(before);
  });

  it("Replace keeps the scene's title, place, chapter, category and beat, clears its summary, and leaves a waiting proposal on it", async () => {
    const book = await fullBook();
    await db.update(sceneTable).set({ summary: "Elena waits for the ferry." }).where(eq(sceneTable.id, book.ferry.id));
    const [proposal] = (await send(book, "POST", "/scenes/propose", { scenes: [{ title: "Ink's ferry", replaces: book.ferry.id }] })).json<Scene[]>();

    const result = await imported(book, {
      plot: "Their plot",
      scenes: [scene("THE FERRY", "Elena leaves.", { category: "climax", beat: "Finale" })],
      notes: [{ title: "Ideas", content: "Two." }],
      characters: [{ name: "Ada", description: "Short.", role: "villain" }],
      choices: { "scene:the ferry": "replace", "note:ideas": "replace", "character:ada": "replace", "plot:": "replace" },
    });
    expect(result).toEqual({ status: "done", added: 0, replaced: 4, skipped: 0 });

    const scenes = await scenesOf(book);
    const ferry = scenes.find((s) => s.id === book.ferry.id)!;
    const { content: _was, summary: _had, updatedAt: _then, ...kept } = book.ferry;
    expect(ferry).toMatchObject({ ...kept, title: "The ferry", category: "clue", beat: "Catalyst", content: "Elena leaves.", summary: null });
    expect(ferry.updatedAt).not.toBe(book.ferry.updatedAt);
    expect(scenes.find((s) => s.id === proposal!.id)).toMatchObject({ status: "proposed", replaces: book.ferry.id, title: "Ink's ferry" });
    expect(scenes).toHaveLength(4);
    expect(await read<Note[]>(book, "/notes")).toMatchObject([{ title: "Ideas", content: "Two." }]);
    expect(await read<Character[]>(book, "/characters")).toMatchObject([{ name: "Ada", description: "Short.", role: "villain" }]);
    expect(await read<NovelMeta>(book, "/meta")).toMatchObject({ plot: "Their plot", instructions: "My rules" });
  });

  it("Keep both numbers the title, (1) then (2); Skip writes nothing", async () => {
    const book = await fullBook();
    const data = {
      scenes: [scene("The ferry", "Elena leaves.")],
      notes: [{ title: "Ideas", content: "Two." }],
      choices: { "scene:the ferry": "keepBoth", "note:ideas": "skip" } as const,
    };
    expect(await imported(book, data)).toEqual({ status: "done", added: 1, replaced: 0, skipped: 1 });
    expect(await imported(book, data)).toEqual({ status: "done", added: 1, replaced: 0, skipped: 1 });
    expect(await outline(book)).toEqual(["-: Opening,The ferry (1),The ferry (2)", "Chapter 1|One: The ferry,The quay"]);
    expect(await read<Note[]>(book, "/notes")).toMatchObject([{ title: "Ideas", content: "One." }]);
  });

  it("refuses Keep both on the plot and on the instructions: there is one of each", async () => {
    const book = await fullBook();
    expect((await importing(book, folder({ plot: "Their plot", choices: { "plot:": "keepBoth" } }))).statusCode).toBe(400);
    expect((await importing(book, folder({ instructions: "Their rules", choices: { "instructions:": "keepBoth" } }))).statusCode).toBe(400);
    expect(await read<NovelMeta>(book, "/meta")).toMatchObject({ plot: "My plot", instructions: "My rules" });
  });
});

describe("the import's guards", () => {
  it("is refused while a turn of Ink runs on the book", async () => {
    const book = await newBook();
    const silent: AgentLog = { info() {}, warn() {}, error() {} };
    const llm = mockLLM({
      chat: {
        // Says one word, then hangs until the turn is aborted, as a slow provider would.
        doStream: async ({ abortSignal }) => ({
          stream: new ReadableStream({
            start(controller) {
              controller.enqueue({ type: "stream-start", warnings: [] });
              controller.enqueue({ type: "text-start", id: "t" });
              controller.enqueue({ type: "text-delta", id: "t", delta: "Allora" });
              abortSignal?.addEventListener("abort", () => controller.error(abortSignal.reason));
            },
          }),
        }),
      },
    });
    const events: AgentStreamEvent[] = [];
    for await (const event of agentChat("Scrivi", book.id, book.user.id, silent, llm)) {
      events.push(event);
      const during = await importing(book, folder({ scenes: [scene("a", "A.")] }));
      expect(during.statusCode).toBe(409);
      expect(during.json<{ error: string }>().error).toMatch(/Ink is still writing/);
      await app.inject({ method: "POST", url: "/api/agent/stop", headers: book.user.headers, payload: { bookId: book.id } });
    }
    expect(events).toHaveLength(1);
    expect(await scenesOf(book)).toEqual([]);
  });

  it("answers 404 for another user's book, and writes nothing into it", async () => {
    const book = await fullBook();
    const other = await signedInUser(app);
    const before = await scenesOf(book);
    const res = await app.inject({ method: "POST", url: `/api/books/${book.id}/import`, headers: other.headers, payload: folder({ scenes: [scene("a", "A.")] }) });
    expect(res.statusCode).toBe(404);
    expect(await scenesOf(book)).toEqual(before);
  });

  it("keeps the limits of a book's size, and takes no more choices than the folder has things", async () => {
    const book = await newBook();
    const many = (n: number) => Array.from({ length: n }, (_, i) => scene(`s${i}`));
    expect((await importing(book, folder({ scenes: many(2001) }))).statusCode).toBe(400);
    expect((await importing(book, folder({ notes: Array.from({ length: 1001 }, () => ({ title: "", content: "" })) }))).statusCode).toBe(400);
    expect((await importing(book, folder({ choices: { "scene:a": "skip", "scene:b": "skip", "scene:c": "skip" } }))).statusCode).toBe(400);
    expect((await importing(book, folder({ choices: { "scene:a": "merge" } as never }))).statusCode).toBe(400);
    expect(await scenesOf(book)).toEqual([]);
  });

  it("has taken the place of the import that made a book", async () => {
    const user = await signedInUser(app);
    const res = await app.inject({ method: "POST", url: "/api/books/import", headers: user.headers, payload: { title: "Imported", ...folder() } });
    expect(res.statusCode).toBe(404);
  });
});

// The owner, 2026-12-15: a scene has an outline flag; a file says nothing of it, so its length decides (150 words).
describe("the outline flag of an imported scene", () => {
  it("marks a short scene as an outline and a long one as written", async () => {
    const book = await newBook();
    await imported(book, { scenes: [scene("Short", "Anna leaves."), scene("Long", Array.from({ length: 150 }, () => "word").join(" "))] });
    expect((await scenesOf(book)).map((s) => [s.title, s.outline])).toEqual([
      ["Short", true],
      ["Long", false],
    ]);
  });
});

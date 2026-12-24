import { eq } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { bookChapters, type ChapterChange, type ChapterRow, type Scene, type ScenePlaced } from "@ink/shared";
import { buildApp } from "../../app.js";
import { db } from "../../db/index.js";
import { chapter, scene as sceneTable } from "../../db/schema.js";
import { signedInUser } from "../../test/user.js";
import { numberOf } from "../../engine/book-snapshot.js";
import { loadTimeline } from "../agent/book-store.js";

let app: FastifyInstance;
beforeAll(async () => {
  app = await buildApp({ logger: false });
});
afterAll(() => app.close());

interface Book {
  headers: { authorization: string };
  /** `/api/novel/:bookId`. */
  url: string;
}

/** A fresh user with a book of scenes titled as given, in narrative order, in no chapter. */
async function bookOf(...titles: string[]): Promise<Book & { id: string; ids: Record<string, string> }> {
  const { headers } = await signedInUser(app);
  const created = await app.inject({ method: "POST", url: "/api/books", headers, payload: { title: "Chapters" } });
  const { id } = created.json<{ id: string }>();
  const url = `/api/novel/${id}`;
  const ids: Record<string, string> = {};
  for (const title of titles) {
    const res = await app.inject({ method: "POST", url: `${url}/scenes`, headers, payload: { title, content: `Text of ${title}.` } });
    ids[title] = res.json<Scene>().id;
  }
  return { headers, url, id, ids };
}

const send = (method: "GET" | "POST" | "PATCH" | "DELETE", book: Book, path: string, payload?: object) =>
  app.inject({ method, url: `${book.url}${path}`, headers: book.headers, ...(payload ? { payload } : {}) });
const post = (book: Book, path: string, payload: object) => send("POST", book, path, payload);

const scenesOf = async (book: Book): Promise<Scene[]> => (await send("GET", book, "/scenes")).json<Scene[]>();
const chaptersOf = async (book: Book): Promise<ChapterRow[]> => (await send("GET", book, "/chapters")).json<ChapterRow[]>();

/** The book as the timeline shows it: "label|title: scenes", the loose scenes under "-". Every place is checked on the way. */
async function outline(book: Book): Promise<string[]> {
  const [chapters, scenes] = [await chaptersOf(book), await scenesOf(book)];
  // No gap and no repeat: the chapters from 0, and the scenes of every group from 0.
  expect(chapters.map((c) => c.orderIndex)).toEqual(chapters.map((_, i) => i));
  for (const chapterId of [null, ...chapters.map((c) => c.id)]) {
    const places = scenes.filter((s) => s.chapterId === chapterId).map((s) => s.orderInChapter);
    expect(places).toEqual(places.map((_, i) => i));
  }
  const { loose, chapters: listed } = bookChapters(chapters, scenes);
  const titles = (list: Scene[]) => list.map((s) => s.title).join(",");
  // `GET /scenes` is in narrative order: the loose scenes, then chapter by chapter.
  expect(titles(scenes)).toBe(titles([...loose, ...listed.flatMap((c) => c.scenes)]));
  return [
    ...(loose.length > 0 ? [`-: ${titles(loose)}`] : []),
    ...listed.map((c) => `${c.label}${c.title ? `|${c.title}` : ""}: ${titles(c.scenes)}`),
  ];
}

/** Starts a chapter at the scene titled `title`; returns the chapter's id. */
async function startAt(book: Book & { ids: Record<string, string> }, title: string, payload: object = {}): Promise<string> {
  const before = new Set((await chaptersOf(book)).map((c) => c.id));
  const res = await post(book, "/chapters", { fromSceneId: book.ids[title], ...payload });
  expect(res.statusCode, res.body).toBe(200);
  return res.json<ChapterChange>().chapters.find((c) => !before.has(c.id))!.id;
}

/** a | Chapter 1 "One": b, c | Chapter 2 "Two": d, e */
async function twoChapters() {
  const book = await bookOf("a", "b", "c", "d", "e");
  const one = await startAt(book, "b", { title: "One" });
  const two = await startAt(book, "d", { title: "Two" });
  return { ...book, one, two };
}
const TWO_CHAPTERS = ["-: a", "Chapter 1|One: b,c", "Chapter 2|Two: d,e"];

const move = (book: Book, sceneId: string, chapterId: string | null, afterSceneId: string | null) =>
  post(book, `/scenes/${sceneId}/move`, { chapterId, afterSceneId });

const propose = async (book: Book, ...scenes: object[]): Promise<Scene[]> =>
  (await post(book, "/scenes/propose", { scenes })).json<Scene[]>();

describe("a chapter is a row of its own", () => {
  it("starts at a scene, taking it and the scenes after it, and leaves the scenes before it loose", async () => {
    const book = await bookOf("a", "b", "c");
    const res = await post(book, "/chapters", { fromSceneId: book.ids.b });
    expect(res.statusCode).toBe(200);
    const { chapters, scenes } = res.json<ChapterChange>();
    expect(chapters).toMatchObject([{ kind: "chapter", title: null, orderIndex: 0 }]);
    // The answer names the scenes that changed place, and none of their text.
    expect(scenes).toEqual([
      { id: book.ids.b, chapterId: chapters[0]!.id, orderInChapter: 0 },
      { id: book.ids.c, chapterId: chapters[0]!.id, orderInChapter: 1 },
    ]);
    expect(res.body).not.toContain("Text of");
    expect(await outline(book)).toEqual(["-: a", "Chapter 1: b,c"]);
  });

  it("started inside a chapter, comes right after it with the rest of its scenes", async () => {
    const book = await twoChapters();
    await startAt(book, "c");
    expect(await outline(book)).toEqual(["-: a", "Chapter 1|One: b", "Chapter 2: c", "Chapter 3|Two: d,e"]);
    // At a loose scene it is the first chapter.
    await startAt(book, "a", { kind: "prologue" });
    expect(await outline(book)).toEqual(["Prologue: a", "Chapter 1|One: b", "Chapter 2: c", "Chapter 3|Two: d,e"]);
  });

  it("can be added empty, at the end, and is numbered; a scene appended to the book lands in it", async () => {
    const book = await twoChapters();
    const res = await post(book, "/chapters", { title: " Three " });
    expect(res.json<ChapterChange>().scenes).toEqual([]);
    expect(await outline(book)).toEqual([...TWO_CHAPTERS, "Chapter 3|Three: "]);
    await post(book, "/scenes", { title: "f" });
    expect(await outline(book)).toEqual([...TWO_CHAPTERS, "Chapter 3|Three: f"]);
  });

  it("is renamed on its own, and an empty title is no title", async () => {
    const book = await twoChapters();
    const renamed = await send("PATCH", book, `/chapters/${book.one}`, { title: "  The storm " });
    expect(renamed.json<ChapterRow>()).toMatchObject({ id: book.one, kind: "chapter", title: "The storm" });
    expect(await outline(book)).toEqual(["-: a", "Chapter 1|The storm: b,c", "Chapter 2|Two: d,e"]);
    expect((await send("PATCH", book, `/chapters/${book.one}`, { title: "  " })).json<ChapterRow>().title).toBeNull();
  });

  it("changes kind: an unnumbered kind is not counted, and the chapters after it keep their numbers", async () => {
    const book = await twoChapters();
    await startAt(book, "e", { kind: "epilogue" });
    expect(await outline(book)).toEqual(["-: a", "Chapter 1|One: b,c", "Chapter 2|Two: d", "Epilogue: e"]);
    await send("PATCH", book, `/chapters/${book.one}`, { kind: "interlude" });
    expect(await outline(book)).toEqual(["-: a", "Interlude|One: b,c", "Chapter 1|Two: d", "Epilogue: e"]);
  });

  it("refuses a kind it does not know, and a chapter or a scene that is not of the book", async () => {
    const book = await twoChapters();
    const other = await twoChapters();
    expect((await send("PATCH", book, `/chapters/${book.one}`, { kind: "appendix" })).statusCode).toBe(400);
    expect((await post(book, "/chapters", { kind: "appendix" })).statusCode).toBe(400);
    expect((await send("PATCH", book, `/chapters/${other.one}`, { title: "Not mine" })).statusCode).toBe(404);
    expect((await send("DELETE", book, `/chapters/${other.one}`)).statusCode).toBe(404);
    expect((await post(book, "/chapters", { fromSceneId: other.ids.b })).statusCode).toBe(404);
    expect(await outline(book)).toEqual(TWO_CHAPTERS);
    expect(await outline(other)).toEqual(TWO_CHAPTERS);
  });

  it("is deleted without its scenes: they join the end of the chapter before it, or the loose scenes for the first", async () => {
    const book = await twoChapters();
    const res = await send("DELETE", book, `/chapters/${book.two}`);
    expect(res.statusCode).toBe(200);
    expect(res.json<ChapterChange>().scenes).toEqual([
      { id: book.ids.d, chapterId: book.one, orderInChapter: 2 },
      { id: book.ids.e, chapterId: book.one, orderInChapter: 3 },
    ]);
    expect(res.body).not.toContain("Text of");
    expect(await outline(book)).toEqual(["-: a", "Chapter 1|One: b,c,d,e"]);

    const again = await twoChapters();
    await send("DELETE", again, `/chapters/${again.one}`);
    // The chapter after it closes up: it is the first now.
    expect(await outline(again)).toEqual(["-: a,b,c", "Chapter 1|Two: d,e"]);
  });

  it("is not a scene's to change: an edit of a scene leaves it where it is", async () => {
    const book = await twoChapters();
    const [b] = (await scenesOf(book)).filter((s) => s.id === book.ids.b);
    const res = await send("PATCH", book, `/scenes/${b!.id}`, { content: "New text.", chapterKind: null, baseUpdatedAt: b!.updatedAt });
    expect(res.json<Scene>()).toMatchObject({ content: "New text.", chapterId: book.one, orderInChapter: 0 });
    expect(await outline(book)).toEqual(TWO_CHAPTERS);
  });
});

describe("a chapter moves", () => {
  const reorder = (book: Book, ids: string[]) => post(book, "/chapters/reorder", { ids });

  it("with one request that writes the chapters' order and no scene row; the scenes and Ink's numbers follow", async () => {
    const book = await twoChapters();
    const before = await db.select().from(sceneTable).where(eq(sceneTable.bookId, book.id)).orderBy(sceneTable.id);

    const res = await reorder(book, [book.two, book.one]);
    expect(res.statusCode, res.body).toBe(200);
    expect(res.json<ChapterRow[]>().map((c) => c.id)).toEqual([book.two, book.one]);

    expect(await outline(book)).toEqual(["-: a", "Chapter 1|Two: d,e", "Chapter 2|One: b,c"]);
    // No scene row was written: places, chapters and `updated_at` are as they were.
    expect(await db.select().from(sceneTable).where(eq(sceneTable.bookId, book.id)).orderBy(sceneTable.id)).toEqual(before);
    // Scene n for Ink is the n-th of the new narrative order.
    const timeline = await loadTimeline(book.id);
    expect(["a", "d", "e", "b", "c"].map((title) => numberOf(timeline, book.ids[title]!))).toEqual([1, 2, 3, 4, 5]);
  });

  it("is refused unless every chapter of the book is listed once, and nothing moves", async () => {
    const book = await twoChapters();
    const other = await twoChapters();
    for (const ids of [[book.one], [book.one, book.one], [book.one, book.two, other.one], [book.one, other.two], []]) {
      expect((await reorder(book, ids)).statusCode).toBe(400);
    }
    expect((await post(book, "/chapters/reorder", { ids: ["not-an-id"] })).statusCode).toBe(400);
    expect(await outline(book)).toEqual(TWO_CHAPTERS);
    expect(await outline(other)).toEqual(TWO_CHAPTERS);
  });
});

describe("a scene moves in the narrative order", () => {
  it("to another place of its own chapter", async () => {
    const book = await twoChapters();
    const res = await move(book, book.ids.c!, book.one, null);
    expect(res.statusCode).toBe(200);
    expect(res.json<ScenePlaced[]>()).toEqual([
      { id: book.ids.c, chapterId: book.one, orderInChapter: 0 },
      { id: book.ids.b, chapterId: book.one, orderInChapter: 1 },
    ]);
    expect(await outline(book)).toEqual(["-: a", "Chapter 1|One: c,b", "Chapter 2|Two: d,e"]);
    await move(book, book.ids.c!, book.one, book.ids.b!);
    expect(await outline(book)).toEqual(TWO_CHAPTERS);
  });

  it("to another chapter, with one request: both chapters close up, and the answer has their scenes and no text", async () => {
    const book = await twoChapters();
    const res = await move(book, book.ids.b!, book.two, book.ids.d!);
    expect(res.statusCode).toBe(200);
    expect(res.json<ScenePlaced[]>()).toEqual([
      { id: book.ids.c, chapterId: book.one, orderInChapter: 0 },
      { id: book.ids.d, chapterId: book.two, orderInChapter: 0 },
      { id: book.ids.b, chapterId: book.two, orderInChapter: 1 },
      { id: book.ids.e, chapterId: book.two, orderInChapter: 2 },
    ]);
    expect(res.body).not.toContain("Text of");
    expect(await outline(book)).toEqual(["-: a", "Chapter 1|One: c", "Chapter 2|Two: d,b,e"]);
  });

  it("out of a chapter that then has none: the chapter stays, empty, and takes a scene back", async () => {
    const book = await twoChapters();
    await move(book, book.ids.b!, book.two, book.ids.e!);
    await move(book, book.ids.c!, null, book.ids.a!);
    expect(await outline(book)).toEqual(["-: a,c", "Chapter 1|One: ", "Chapter 2|Two: d,e,b"]);
    await move(book, book.ids.a!, book.one, null);
    expect(await outline(book)).toEqual(["-: c", "Chapter 1|One: a", "Chapter 2|Two: d,e,b"]);
  });

  it("to the loose scenes, which open the book", async () => {
    const book = await twoChapters();
    await move(book, book.ids.e!, null, null);
    expect(await outline(book)).toEqual(["-: e,a", "Chapter 1|One: b,c", "Chapter 2|Two: d"]);
    expect((await scenesOf(book)).map((s) => s.title)).toEqual(["e", "a", "b", "c", "d"]);
  });

  it("is refused after a scene of another chapter, after itself, or with an id that is not of the book, and nothing moves", async () => {
    const book = await twoChapters();
    const other = await twoChapters();
    expect((await move(book, book.ids.b!, book.two, book.ids.c!)).statusCode).toBe(400);
    expect((await move(book, book.ids.b!, book.one, book.ids.b!)).statusCode).toBe(400);
    expect((await move(book, book.ids.b!, null, book.ids.d!)).statusCode).toBe(400);
    expect((await move(book, book.ids.b!, other.two, null)).statusCode).toBe(404);
    expect((await move(book, book.ids.b!, book.two, other.ids.d!)).statusCode).toBe(404);
    expect((await move(book, other.ids.b!, book.two, null)).statusCode).toBe(404);
    expect((await post(book, `/scenes/${book.ids.b}/move`, { chapterId: book.two })).statusCode).toBe(400);
    expect(await outline(book)).toEqual(TWO_CHAPTERS);
    expect(await outline(other)).toEqual(TWO_CHAPTERS);
  });

  it("not by the chronological order, which leaves every scene in its chapter", async () => {
    const book = await twoChapters();
    const ids = (await scenesOf(book)).map((s) => s.id).reverse();
    const res = await post(book, "/scenes/reorder", { ids });
    expect(res.json()).toEqual({ ids });
    expect(await outline(book)).toEqual(TWO_CHAPTERS);
    expect((await scenesOf(book)).map((s) => s.chronologicalOrder)).toEqual([4, 3, 2, 1, 0]);
    expect((await post(book, "/scenes/reorder", { ids: ids.slice(1) })).statusCode).toBe(400);
  });
});

describe("scenes come and go, the chapters stay", () => {
  it("a new scene is in the chapter of the scene it follows, and first of the loose scenes when it opens the book", async () => {
    const book = await twoChapters();
    await post(book, "/scenes", { title: "b+", afterSceneId: book.ids.b });
    await post(book, "/scenes", { title: "first", afterSceneId: null });
    await post(book, "/scenes", { title: "last" });
    expect(await outline(book)).toEqual(["-: first,a", "Chapter 1|One: b,b+,c", "Chapter 2|Two: d,e,last"]);
  });

  it("a proposal takes the chapter of the scene it replaces, or of the scene it follows", async () => {
    const book = await twoChapters();
    const [replacing, another, following, opening] = await propose(
      book,
      { title: "b1", replaces: book.ids.b },
      { title: "b2", replaces: book.ids.b },
      { title: "e+", afterSceneId: book.ids.e },
      { title: "first", afterSceneId: null },
    );
    expect(replacing).toMatchObject({ chapterId: book.one, orderInChapter: 1, status: "proposed" });
    expect(another).toMatchObject({ chapterId: book.one, orderInChapter: 2 });
    expect(following).toMatchObject({ chapterId: book.two, orderInChapter: 2 });
    expect(opening).toMatchObject({ chapterId: null, orderInChapter: 0 });
    expect(await outline(book)).toEqual(["-: first,a", "Chapter 1|One: b,b1,b2,c", "Chapter 2|Two: d,e,e+"]);
  });

  it("the children of a split stay in the mother's chapter, at her place", async () => {
    const book = await twoChapters();
    const parts = [{ title: "b1", content: "One." }, { title: "b2", content: "Two." }];
    expect((await post(book, `/scenes/${book.ids.b}/split`, { scenes: parts })).statusCode).toBe(200);
    expect(await outline(book)).toEqual(["-: a", "Chapter 1|One: b1,b2,c", "Chapter 2|Two: d,e"]);
  });

  it("accepted proposals are in the chapter they were proposed in: a split, one of two, an edit", async () => {
    const book = await twoChapters();
    const proposals = await propose(book, { title: "b1", replaces: book.ids.b }, { title: "b2", replaces: book.ids.b });
    await post(book, "/scenes/accept", { ids: proposals.map((p) => p.id) });
    expect(await outline(book)).toEqual(["-: a", "Chapter 1|One: b1,b2,c", "Chapter 2|Two: d,e"]);

    // Accepting one of two: the other goes with the replaced scene.
    const again = await propose(book, { title: "d1", replaces: book.ids.d }, { title: "d2", replaces: book.ids.d });
    await post(book, "/scenes/accept", { ids: [again[1]!.id] });
    expect(await outline(book)).toEqual(["-: a", "Chapter 1|One: b1,b2,c", "Chapter 2|Two: d2,e"]);

    const [edit] = await propose(book, { title: "c, edited", replaces: book.ids.c });
    await post(book, "/scenes/accept", { ids: [edit!.id] });
    expect(await outline(book)).toEqual(["-: a", "Chapter 1|One: b1,b2,c, edited", "Chapter 2|Two: d2,e"]);
  });

  it("a discarded proposal goes and its chapter closes up", async () => {
    const book = await twoChapters();
    const [proposal] = await propose(book, { title: "p", afterSceneId: book.ids.b });
    expect(await outline(book)).toEqual(["-: a", "Chapter 1|One: b,p,c", "Chapter 2|Two: d,e"]);
    await post(book, "/scenes/discard", { ids: [proposal!.id] });
    expect(await outline(book)).toEqual(TWO_CHAPTERS);
  });

  it("a deleted scene goes with the proposal replacing it, and the last scene of a chapter leaves the chapter there, empty", async () => {
    const book = await twoChapters();
    const [proposal] = await propose(book, { title: "b1", content: "New text of b.", replaces: book.ids.b });
    const deleted = await send("DELETE", book, `/scenes/${book.ids.b}`);
    const answer = deleted.json<{ removed: string[] }>();
    expect({ ...answer, removed: [...answer.removed].sort() }).toEqual({ removed: [book.ids.b, proposal!.id].sort() });
    expect(deleted.body).not.toContain("ext of");
    expect(await outline(book)).toEqual(["-: a", "Chapter 1|One: c", "Chapter 2|Two: d,e"]);

    await send("DELETE", book, `/scenes/${book.ids.c}`);
    expect(await outline(book)).toEqual(["-: a", "Chapter 1|One: ", "Chapter 2|Two: d,e"]);
    expect((await scenesOf(book)).map((s) => s.chronologicalOrder).sort()).toEqual([0, 1, 2]);
  });
});

describe("a book with chapters", () => {
  it("is deleted whole: its chapters and its scenes go with it", async () => {
    const book = await twoChapters();
    await post(book, "/chapters", {});
    const rows = async () => [
      await db.$count(chapter, eq(chapter.bookId, book.id)),
      await db.$count(sceneTable, eq(sceneTable.bookId, book.id)),
    ];
    expect(await rows()).toEqual([3, 5]);
    const res = await app.inject({ method: "DELETE", url: `/api/books/${book.id}`, headers: book.headers });
    expect(res.statusCode).toBe(200);
    expect(await rows()).toEqual([0, 0]);
  });
});

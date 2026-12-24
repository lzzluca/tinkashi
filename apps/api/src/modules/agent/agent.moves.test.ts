import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import type { AgentStreamEvent, ChapterRow, Scene } from "@ink/shared";
import { db } from "../../db/index.js";
import { chapter, scene } from "../../db/schema.js";
import { newUserWithBook } from "../../test/book.js";
import { calls, handle, mockLLM, says } from "../../test/mock-llm.js";
import { createChapter, createScene, getNovelMeta, proposeScenes } from "../novel/novel.service.js";
import { byNarrativeOrder } from "../novel/narrative-order.js";
import { agentChat, type AgentLog } from "./agent.service.js";

// ============================================================
// Ink's moves (`23-chapters-table/09` and `/10`): a turn whose chat calls
// `moveScene` or `moveChapter`, run as the route runs it, on the mock model
// and the test database. A move is direct: what is asserted is the book's
// rows, never a proposal.
// ============================================================

const silent: AgentLog = { info() {}, warn() {}, error() {} };

type Book = Awaited<ReturnType<typeof chapteredBook>>;

/** A (loose) · Chapter 1 "Storm": B, C · Chapter 2: D, E. */
async function chapteredBook() {
  const book = await newUserWithBook();
  const make = (title: string) => createScene(book.userId, book.bookId, { title, content: `What happens in ${title}.` });
  const a = await make("A");
  const b = await make("B");
  const c = await make("C");
  const d = await make("D");
  const e = await make("E");
  await createChapter(book.userId, book.bookId, { fromSceneId: d.id });
  await createChapter(book.userId, book.bookId, { title: "Storm", fromSceneId: b.id });
  const [storm, second] = await chaptersOf(book.bookId);
  return { ...book, a, b, c, d, e, storm: storm!, second: second! };
}

const chaptersOf = (bookId: string): Promise<ChapterRow[]> =>
  db.select().from(chapter).where(eq(chapter.bookId, bookId)).orderBy(chapter.orderIndex);
const rowsOf = (bookId: string): Promise<Scene[]> =>
  db.select().from(scene).where(eq(scene.bookId, bookId)).orderBy(...byNarrativeOrder);

/** The book as the timeline reads it: the loose scenes, then each chapter's, by title. */
async function layout(bookId: string): Promise<string> {
  const [chapters, scenes] = await Promise.all([chaptersOf(bookId), rowsOf(bookId)]);
  const group = (chapterId: string | null) => scenes.filter((s) => s.chapterId === chapterId).map((s) => s.title).join("");
  return [group(null), ...chapters.map((c) => group(c.id))].join(" | ");
}

/** One turn whose chat calls one tool: the user's stream, what the tool answered, and the model's script. */
async function turnCalling(book: { userId: string; bookId: string }, toolName: string, input: object) {
  const llm = mockLLM({ chat: { doStream: [calls(toolName, input), says("Fatto.")] } });
  const events: AgentStreamEvent[] = [];
  for await (const event of agentChat("Sposta", book.bookId, book.userId, silent, llm)) events.push(event);
  const answered = (llm.chat.doStreamCalls[1]?.prompt ?? []).flatMap((m) =>
    m.role === "tool" ? m.content.flatMap((part) => (part.type === "tool-result" ? [part.output] : [])) : [],
  );
  return { events, llm, result: JSON.stringify(answered) };
}

const moveScene = (book: Book, input: object) => turnCalling(book, "moveScene", input);

describe("Ink moves a scene", () => {
  it("to another chapter, last of it when no place is asked: directly, and the stream carries the book's scenes", async () => {
    const book = await chapteredBook();
    expect(await layout(book.bookId)).toBe("A | BC | DE");

    const { events, result } = await moveScene(book, { sceneIds: [handle(book.b)], chapterId: handle(book.second) });

    expect(await layout(book.bookId)).toBe("A | C | DEB");
    const rows = await rowsOf(book.bookId);
    // No proposal, no card: the scene itself moved and nothing waits for an accept.
    expect(rows.map((s) => s.status)).toEqual(Array(5).fill("accepted"));
    expect(events.map((e) => e.type)).toEqual(["tool_call", "scenes", "text_delta", "usage", "done"]);
    // What the open timeline takes: every scene with its chapter and its place, as the database has them.
    expect(events.flatMap((e) => (e.type === "scenes" ? [e.scenes] : []))).toEqual([rows]);
    // The chat is told where the scene is now, by its new number.
    expect(result).toContain(`"sceneId":"${handle(book.b)}","sceneNumber":5,"title":"B"`);
    expect(result).toContain("Chapter 2");
    expect(result).not.toContain("error");
  });

  it("to the loose scenes, and the next turn reads the new narrative order", async () => {
    const book = await chapteredBook();

    await moveScene(book, { sceneIds: [handle(book.e)], chapterId: "loose" });

    expect(await layout(book.bookId)).toBe("AE | BC | D");
    const next = mockLLM({ chat: { doStream: says("Ecco.") } });
    for await (const _event of agentChat("E adesso?", book.bookId, book.userId, silent, next)) void _event;
    const listing = String(next.chat.doStreamCalls[0]?.prompt.find((m) => m.role === "system")?.content);
    const at = (title: string) => listing.indexOf(`**${title}**`);
    expect(listing).toContain(`2. [${handle(book.e)}] **E**`);
    expect([at("A"), at("E"), at("B"), at("C"), at("D")]).toEqual([at("A"), at("E"), at("B"), at("C"), at("D")].sort((x, y) => x - y));
    // A chapter is named to the chat with its id, as a scene is.
    expect(listing).toContain(`### [${handle(book.storm)}] Chapter 1 — Storm`);
  });

  it("before or after a named scene, in another chapter and in its own", async () => {
    const book = await chapteredBook();

    // The chapter is the named scene's: none has to be said.
    await moveScene(book, { sceneIds: [handle(book.a)], beforeSceneId: handle(book.e) });
    expect(await layout(book.bookId)).toBe(" | BC | DAE");
    await moveScene(book, { sceneIds: [handle(book.b)], afterSceneId: handle(book.d) });
    expect(await layout(book.bookId)).toBe(" | C | DBAE");
    // In its own chapter.
    await moveScene(book, { sceneIds: [handle(book.e)], beforeSceneId: handle(book.d) });
    expect(await layout(book.bookId)).toBe(" | C | EDBA");
    await moveScene(book, { sceneIds: [handle(book.e)], afterSceneId: handle(book.b) });
    expect(await layout(book.bookId)).toBe(" | C | DBEA");
  });

  it("to a chapter or out of every chapter: the last of it; with nothing asked, the last of its own", async () => {
    const book = await chapteredBook();

    await moveScene(book, { sceneIds: [handle(book.a)], chapterId: handle(book.storm) });
    expect(await layout(book.bookId)).toBe(" | BCA | DE");
    await moveScene(book, { sceneIds: [handle(book.b)], chapterId: "loose" });
    expect(await layout(book.bookId)).toBe("B | CA | DE");
    await moveScene(book, { sceneIds: [handle(book.d)] });
    expect(await layout(book.bookId)).toBe("B | CA | ED");
  });

  it("refuses, with a message the chat reads and nothing moved, what is not of the book or cannot move", async () => {
    const book = await chapteredBook();
    const other = await chapteredBook();
    const [proposal] = await proposeScenes(book.bookId, [{ title: "P", content: "A proposal.", afterSceneId: book.a.id }]);
    const before = await rowsOf(book.bookId);
    const otherBefore = await rowsOf(other.bookId);
    const mine = handle(book.b);

    const refused: [why: string, input: object, message: string][] = [
      ["another book's scene", { sceneIds: [handle(other.b)], chapterId: handle(book.second) }, "No scene of this book has the id"],
      ["another book's scene, by its whole id", { sceneIds: [other.b.id] }, "No scene of this book has the id"],
      ["a scene that does not exist", { sceneIds: ["00000000"], chapterId: "loose" }, "No scene of this book has the id"],
      ["another book's chapter", { sceneIds: [mine], chapterId: handle(other.second) }, "No chapter of this book has the id"],
      ["another book's chapter, by its whole id", { sceneIds: [mine], chapterId: other.second.id }, "No chapter of this book has the id"],
      ["a chapter that does not exist", { sceneIds: [mine], chapterId: "00000000" }, "No chapter of this book has the id"],
      ["a scene's id where a chapter's goes", { sceneIds: [mine], chapterId: handle(book.d) }, "No chapter of this book has the id"],
      ["another book's scene to land after", { sceneIds: [mine], afterSceneId: handle(other.d) }, "No scene of this book has the id"],
      ["a proposed scene", { sceneIds: [handle(proposal!)], chapterId: handle(book.second) }, "is a proposal"],
      ["a place said twice", { sceneIds: [mine], afterSceneId: handle(book.d), beforeSceneId: handle(book.e) }, "one place"],
      ["a chapter and a scene of it", { sceneIds: [mine], chapterId: handle(book.second), afterSceneId: handle(book.d) }, "one place"],
      ["a scene before itself", { sceneIds: [mine], beforeSceneId: mine }, "itself"],
      ["a chapter and a scene of another", { sceneIds: [mine], chapterId: "loose", afterSceneId: handle(book.d) }, "one place"],
    ];
    for (const [why, input, message] of refused) {
      const { events, result } = await moveScene(book, input);
      expect(result, why).toContain('"error"');
      expect(result, why).toContain(message);
      expect(events.map((e) => e.type), why).toEqual(["tool_call", "text_delta", "usage", "done"]);
      expect(await rowsOf(book.bookId), why).toEqual(before);
    }
    expect(await rowsOf(other.bookId)).toEqual(otherBefore);
  });
});

/** The chapters in order, each with its scenes: the loose scenes first. */
async function chapterLayout(bookId: string): Promise<string> {
  const [chapters, scenes] = await Promise.all([chaptersOf(bookId), rowsOf(bookId)]);
  const group = (chapterId: string | null) => scenes.filter((s) => s.chapterId === chapterId).map((s) => s.title).join("");
  return [group(null), ...chapters.map((c) => `${c.title ?? c.kind}:${group(c.id)}`)].join(" | ");
}

/** A (loose) · "Storm": B, C · a chapter: D, E · an epilogue with no scene. */
async function bookOfThreeChapters() {
  const book = await chapteredBook();
  await createChapter(book.userId, book.bookId, { kind: "epilogue" });
  const epilogue = (await chaptersOf(book.bookId)).at(-1)!;
  return { ...book, epilogue };
}

const moveChapter = (book: Book, input: object) => turnCalling(book, "moveChapter", input);

describe("Ink moves a chapter", () => {
  it("to the end of the book when no place is asked, its scenes with it: directly, and the stream carries the chapters", async () => {
    const book = await bookOfThreeChapters();
    expect(await chapterLayout(book.bookId)).toBe("A | Storm:BC | chapter:DE | epilogue:");
    const places = async () => (await rowsOf(book.bookId)).map((s) => [s.id, s.chapterId, s.orderInChapter, s.status]).sort();
    const before = await places();

    const { events, result } = await moveChapter(book, { chapterId: handle(book.storm) });

    expect(await chapterLayout(book.bookId)).toBe("A | chapter:DE | epilogue: | Storm:BC");
    // Only the chapters' order is written: every scene is in the chapter and at the place it had.
    expect(await places()).toEqual(before);
    expect(events.map((e) => e.type)).toEqual(["tool_call", "chapters", "text_delta", "usage", "done"]);
    // What the open timeline takes: the chapters as the database has them. JSON, as the stream sends them.
    const sent = events.flatMap((e) => (e.type === "chapters" ? [e.chapters] : []));
    expect(JSON.parse(JSON.stringify(sent))).toEqual([JSON.parse(JSON.stringify(await chaptersOf(book.bookId)))]);
    // The chat is told what every chapter is called now: the one that was Chapter 2 is Chapter 1.
    expect(result).toContain(`{"chapterId":"${handle(book.second)}","name":"Chapter 1"},{"chapterId":"${handle(book.epilogue)}","name":"Epilogue"},{"chapterId":"${handle(book.storm)}","name":"Chapter 2 — Storm"}`);
    expect(result).not.toContain("error");

    // The next turn reads the new narrative order.
    const next = mockLLM({ chat: { doStream: says("Ecco.") } });
    for await (const _event of agentChat("E adesso?", book.bookId, book.userId, silent, next)) void _event;
    const listing = String(next.chat.doStreamCalls[0]?.prompt.find((m) => m.role === "system")?.content);
    expect(listing).toContain(`2. [${handle(book.d)}] **D**`);
    expect(listing).toContain(`### [${handle(book.epilogue)}] Epilogue\n(no scenes)\n### [${handle(book.storm)}] Chapter 2 — Storm\n4. [${handle(book.b)}] **B**`);
  });

  it("before or after a named chapter; with no place asked, the last of the book", async () => {
    const book = await bookOfThreeChapters();
    const [storm, second, epilogue] = [book.storm, book.second, book.epilogue].map(handle);

    await moveChapter(book, { chapterId: epilogue, beforeChapterId: storm });
    expect(await chapterLayout(book.bookId)).toBe("A | epilogue: | Storm:BC | chapter:DE");
    await moveChapter(book, { chapterId: epilogue, afterChapterId: storm });
    expect(await chapterLayout(book.bookId)).toBe("A | Storm:BC | epilogue: | chapter:DE");
    await moveChapter(book, { chapterId: second, beforeChapterId: storm });
    expect(await chapterLayout(book.bookId)).toBe("A | chapter:DE | Storm:BC | epilogue:");
    await moveChapter(book, { chapterId: storm });
    expect(await chapterLayout(book.bookId)).toBe("A | chapter:DE | epilogue: | Storm:BC");
  });

  it("refuses, with a message the chat reads and nothing moved, a chapter that is not of the book", async () => {
    const book = await bookOfThreeChapters();
    const other = await bookOfThreeChapters();
    const before = await chaptersOf(book.bookId);
    const otherBefore = await chaptersOf(other.bookId);
    const mine = handle(book.storm);

    const refused: [why: string, input: object, message: string][] = [
      ["another book's chapter", { chapterId: handle(other.storm) }, "No chapter of this book has the id"],
      ["another book's chapter, by its whole id", { chapterId: other.storm.id }, "No chapter of this book has the id"],
      ["a chapter that does not exist", { chapterId: "00000000" }, "No chapter of this book has the id"],
      ["a scene's id where a chapter's goes", { chapterId: handle(book.b) }, "No chapter of this book has the id"],
      ["another book's chapter to go after", { chapterId: mine, afterChapterId: handle(other.second) }, "No chapter of this book has the id"],
      ["a chapter to go before that does not exist", { chapterId: mine, beforeChapterId: "00000000" }, "No chapter of this book has the id"],
      ["a place said twice", { chapterId: mine, afterChapterId: handle(book.second), beforeChapterId: handle(book.epilogue) }, "one place"],
      ["a chapter before itself", { chapterId: mine, beforeChapterId: mine }, "itself"],
    ];
    for (const [why, input, message] of refused) {
      const { events, result } = await moveChapter(book, input);
      expect(result, why).toContain('"error"');
      expect(result, why).toContain(message);
      expect(events.map((e) => e.type), why).toEqual(["tool_call", "text_delta", "usage", "done"]);
      expect(await chaptersOf(book.bookId), why).toEqual(before);
    }
    expect(await chaptersOf(other.bookId)).toEqual(otherBefore);
  });
});

describe("Ink sets the book's framework", () => {
  const setFramework = (book: { userId: string; bookId: string }, input: object) => turnCalling(book, "setFramework", input);

  it("directly, on a book with no planning data yet, and the stream carries the planning data", async () => {
    const book = await newUserWithBook();
    expect(await getNovelMeta(book.userId, book.bookId)).toBeNull();

    const { events, result } = await setFramework(book, { framework: "three_acts" });

    const meta = await getNovelMeta(book.userId, book.bookId);
    expect(meta?.framework).toBe("three_acts");
    expect(events.map((e) => e.type)).toEqual(["tool_call", "meta", "text_delta", "usage", "done"]);
    // What the open app takes: the row as the database has it. JSON, as the stream sends it.
    const sent = events.flatMap((e) => (e.type === "meta" ? [e.meta] : []));
    expect(JSON.parse(JSON.stringify(sent))).toEqual([JSON.parse(JSON.stringify(meta))]);
    // The chat is told what is chosen now and its beats.
    expect(result).toContain('"framework":"three_acts"');
    expect(result).toContain("Setup");
    expect(result).not.toContain("error");

    // The next turn reads the framework chosen.
    const next = mockLLM({ chat: { doStream: says("Ecco.") } });
    for await (const _event of agentChat("E adesso?", book.bookId, book.userId, silent, next)) void _event;
    expect(String(next.chat.doStreamCalls[0]?.prompt.find((m) => m.role === "system")?.content)).toContain("## Framework\nthree_acts\n");
  });

  it("changes nothing else: the plot and the instructions stay, and a scene keeps the beat it carried", async () => {
    const book = await chapteredBook();
    await setFramework(book, { framework: "three_acts" });
    const before = await getNovelMeta(book.userId, book.bookId);
    await db.update(scene).set({ beat: "Setup" }).where(eq(scene.id, book.a.id));

    await setFramework(book, { framework: "hero_journey" });

    const after = await getNovelMeta(book.userId, book.bookId);
    expect(after).toMatchObject({ framework: "hero_journey", plot: before!.plot, instructions: before!.instructions });
    expect((await rowsOf(book.bookId)).find((s) => s.id === book.a.id)?.beat).toBe("Setup");
  });

  it("to none takes the framework away, and a name that is no framework is refused with nothing written", async () => {
    const book = await newUserWithBook();
    await setFramework(book, { framework: "save_the_cat" });

    const { result } = await setFramework(book, { framework: "none" });
    expect((await getNovelMeta(book.userId, book.bookId))?.framework).toBe("none");
    expect(result).not.toContain("error");

    const refused = await setFramework(book, { framework: "Three acts" });
    expect((await getNovelMeta(book.userId, book.bookId))?.framework).toBe("none");
    expect(refused.events.map((e) => e.type)).not.toContain("meta");
  });
});

import { randomUUID } from "node:crypto";
import { and, eq, getTableColumns, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { chapter, character, note, novelMeta, scene } from "../../db/schema.js";
import { Errors } from "../../lib/errors.js";
import { assertBookOwned } from "../books/books.service.js";
import { byNarrativeOrder } from "../novel/narrative-order.js";
import { createCharacter, createNote, moveScene, proposeScenes, reorderChapters, searchScenesInBook, updateSceneContent } from "../novel/novel.service.js";
import { inkSaved, instructionsAfter } from "../../lib/ink-saves.js";
import type { BookSnapshot, Timeline } from "../../engine/book-snapshot.js";
import type { BookStore } from "../../engine/ports.js";
import { reportSlow, timed, type SlowLog } from "../../lib/slow.js";

const chaptersOf = (bookId: string) =>
  db.select().from(chapter).where(eq(chapter.bookId, bookId)).orderBy(chapter.orderIndex);

/** The book as it stands now. The caller must have checked that the user owns it. */
export async function loadBookSnapshot(bookId: string): Promise<BookSnapshot> {
  const [[meta], notes, characters, chapters, scenes] = await Promise.all([
    db.select().from(novelMeta).where(eq(novelMeta.bookId, bookId)).limit(1),
    db.select().from(note).where(eq(note.bookId, bookId)).orderBy(note.orderIndex),
    db.select().from(character).where(eq(character.bookId, bookId)).orderBy(character.orderIndex),
    chaptersOf(bookId),
    db.select().from(scene).where(eq(scene.bookId, bookId)).orderBy(...byNarrativeOrder),
  ]);
  return {
    plot: meta?.plot ?? "",
    framework: meta?.framework ?? "none",
    notes,
    characters,
    chapters,
    scenes,
  };
}

/**
 * The timeline as it stands now, without any scene's text: what a tool reads
 * to number scenes after a write. The caller must have checked that the user owns the book.
 */
export async function loadTimeline(bookId: string): Promise<Timeline> {
  const { content: _content, summary: _summary, ...columns } = getTableColumns(scene);
  const [chapters, scenes] = await Promise.all([
    chaptersOf(bookId),
    db.select(columns).from(scene).where(eq(scene.bookId, bookId)).orderBy(...byNarrativeOrder),
  ]);
  return { chapters, scenes };
}

/** The store of one book, for the user who owns it. Throws the not-found of `assertBookOwned` for anyone else. */
export async function openBookStore(userId: string, bookId: string): Promise<BookStore> {
  await assertBookOwned(userId, bookId);
  // The book lives here and in no argument: every query below filters on it.
  const ofBook = (sceneId: string) => and(eq(scene.id, sceneId), eq(scene.bookId, bookId));
  const proposalOfBook = (sceneId: string) => and(ofBook(sceneId), eq(scene.status, "proposed"));
  return {
    snapshot: () => loadBookSnapshot(bookId),
    timeline: () => loadTimeline(bookId),
    scenes: () => db.select().from(scene).where(eq(scene.bookId, bookId)).orderBy(...byNarrativeOrder),
    searchScenes: (query) => searchScenesInBook(bookId, query),
    proposeScenes: (drafts) => proposeScenes(bookId, drafts),
    // One statement, the status in its WHERE: nothing can accept the proposal between a check and the write.
    writeProposal: async (sceneId, { title, content, summary, outline }) => {
      const [updated] = await db
        .update(scene)
        .set({ title, content, summary, outline, updatedAt: sql`clock_timestamp()` })
        .where(proposalOfBook(sceneId))
        .returning();
      if (!updated) throw Errors.notFound("Scene not found");
      return updated;
    },
    saveSummary: (sceneId, summary) => updateSceneContent(bookId, sceneId, { summary }),
    deleteProposal: async (sceneId) => {
      await db.delete(scene).where(proposalOfBook(sceneId));
    },
    // The user's own move, with its rules: a scene, a chapter or a scene to land after of another book is not found.
    moveScene: async (sceneId, to) => {
      await moveScene(userId, bookId, sceneId, to);
    },
    reorderChapters: (ids) => reorderChapters(userId, bookId, ids),
    // One statement: the row is made with the framework, or the one there takes it and nothing else of it changes.
    setFramework: async (framework) => {
      const [saved] = await db
        .insert(novelMeta)
        .values({ id: randomUUID(), bookId, framework })
        .onConflictDoUpdate({ target: novelMeta.bookId, set: { framework, updatedAt: sql`clock_timestamp()` } })
        .returning();
      return saved!;
    },
    // Each of the four reads its row locked and writes it in one transaction: a save of the user's that
    // was answered before is in the text read, and one that comes after starts from an older version and is refused as stale.
    addInstruction: (line) =>
      db.transaction(async (tx) => {
        // Made first when the book has no planning data: the row is then there to lock.
        await tx.insert(novelMeta).values({ id: randomUUID(), bookId }).onConflictDoNothing();
        const [held] = await tx.select().from(novelMeta).where(eq(novelMeta.bookId, bookId)).for("update");
        const instructions = instructionsAfter(held!.instructions, line, new Date());
        const [saved] = await tx
          .update(novelMeta)
          .set({ instructions, updatedAt: sql`clock_timestamp()` })
          .where(eq(novelMeta.bookId, bookId))
          .returning();
        return saved!;
      }),
    addPlotText: (text) =>
      db.transaction(async (tx) => {
        await tx.insert(novelMeta).values({ id: randomUUID(), bookId }).onConflictDoNothing();
        const [held] = await tx.select().from(novelMeta).where(eq(novelMeta.bookId, bookId)).for("update");
        const [saved] = await tx
          .update(novelMeta)
          .set({ plot: inkSaved(held!.plot, text, new Date()), updatedAt: sql`clock_timestamp()` })
          .where(eq(novelMeta.bookId, bookId))
          .returning();
        return saved!;
      }),
    addCharacterLine: (characterId, line) =>
      db.transaction(async (tx) => {
        const ofBook = and(eq(character.id, characterId), eq(character.bookId, bookId));
        const [held] = await tx.select().from(character).where(ofBook).for("update");
        if (!held) throw Errors.notFound("Character not found");
        const [saved] = await tx
          .update(character)
          .set({ description: inkSaved(held.description, line, new Date()), updatedAt: sql`clock_timestamp()` })
          .where(ofBook)
          .returning();
        return saved!;
      }),
    addNoteText: (noteId, text) =>
      db.transaction(async (tx) => {
        const ofBook = and(eq(note.id, noteId), eq(note.bookId, bookId));
        const [held] = await tx.select().from(note).where(ofBook).for("update");
        if (!held) throw Errors.notFound("Note not found");
        const [saved] = await tx
          .update(note)
          .set({ content: inkSaved(held.content, text, new Date()), updatedAt: sql`clock_timestamp()` })
          .where(ofBook)
          .returning();
        return saved!;
      }),
    // The user's own, through their service.
    createCharacter: (data) => createCharacter(userId, bookId, data),
    createNote: (data) => createNote(userId, bookId, data),
  };
}

/**
 * A book's store with its two heavy reads timed (`lib/slow.ts`): the host's
 * doing, so the engine's port stays as it is. `report`, at the end of a turn,
 * says how many snapshots the turn took when together they were slow: each
 * `readNotes` and `readScene` loads the whole book once more.
 */
export function watchBookStore(
  store: BookStore,
  log: SlowLog,
  bookId: string,
  now: () => number = () => performance.now(),
): { store: BookStore; report: () => void } {
  let snapshots = 0;
  let total = 0;
  return {
    store: {
      ...store,
      snapshot: async () => {
        const started = now();
        const book = await store.snapshot();
        const ms = now() - started;
        snapshots += 1;
        total += ms;
        reportSlow(log, "snapshot", ms, {
          bookId,
          scenes: book.scenes.length,
          characters: book.scenes.reduce((sum, s) => sum + s.content.length, 0),
        });
        return book;
      },
      searchScenes: (query) => timed(log, "search", () => store.searchScenes(query), (hits) => ({ bookId, hits: hits.length }), now),
    },
    report: () => reportSlow(log, "turn snapshots", total, { bookId, snapshots }),
  };
}

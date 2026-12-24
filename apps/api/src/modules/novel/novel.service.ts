import { and, eq, asc, desc, gt, gte, inArray, isNull, lt, max, or, sql, type SQL } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { randomUUID } from "node:crypto";
import { db } from "../../db/index.js";
import type {
  ChapterChange,
  ChapterCreate,
  ChapterRow,
  ChapterUpdate,
  Character,
  CharacterCreate,
  CharacterUpdate,
  Note,
  NoteInput,
  NovelMeta,
  NovelMetaUpdate,
  Scene,
  SceneCreate,
  SceneDeleteResult,
  SceneMove,
  ScenePlace,
  ScenePlaced,
  SceneProposalInput,
  SceneReorderResult,
  SceneSearchHit,
  SceneSplitPart,
  SceneUpdate,
  Versioned,
} from "@ink/shared";
import { book, novelMeta, chapter, character, note, scene } from "../../db/schema.js";
import { Errors } from "../../lib/errors.js";
import { assertBookOwned } from "../books/books.service.js";
import { chapterTitleStored } from "./chapter-headings.js";
import { byNarrativeOrder } from "./narrative-order.js";

/** The transaction handle `db.transaction` hands its callback. */
type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * True on the row a save started from: its `updatedAt` is still the one the
 * client was given. Compared as the text that was sent out, never read as a
 * date, so whatever a client sends is a version that matches or does not.
 */
export const stillAt = (updatedAt: AnyPgColumn, base: string): SQL =>
  sql`${updatedAt}::text = ${base}`;

/** Rejects a reorder that does not list every item of the book exactly once. */
function assertFullPermutation(existingIds: string[], ids: string[]): void {
  const existing = new Set(existingIds);
  const isPermutation =
    ids.length === existing.size &&
    new Set(ids).size === ids.length &&
    ids.every((id) => existing.has(id));
  if (!isPermutation) {
    throw Errors.badRequest("ids must list every item of the book exactly once");
  }
}

// ---- Novel Meta ----

export async function getNovelMeta(
  userId: string,
  bookId: string,
): Promise<NovelMeta | null> {
  await assertBookOwned(userId, bookId);
  const [row] = await db
    .select()
    .from(novelMeta)
    .where(eq(novelMeta.bookId, bookId))
    .limit(1);
  return row ?? null;
}

export async function upsertNovelMeta(
  userId: string,
  bookId: string,
  { baseUpdatedAt, ...data }: Versioned<NovelMetaUpdate, string | null>,
): Promise<NovelMeta> {
  await assertBookOwned(userId, bookId);
  // No version is the version of a book with no planning data yet: the row is made, unless one is there.
  const [row] =
    baseUpdatedAt === null
      ? await db.insert(novelMeta).values({ id: randomUUID(), bookId, ...data }).onConflictDoNothing().returning()
      : await db
          .update(novelMeta)
          .set({ ...data, updatedAt: sql`clock_timestamp()` })
          .where(and(eq(novelMeta.bookId, bookId), stillAt(novelMeta.updatedAt, baseUpdatedAt)))
          .returning();
  if (row) return row;
  const [current] = await db.select().from(novelMeta).where(eq(novelMeta.bookId, bookId)).limit(1);
  throw Errors.stale(current ?? null);
}

// ---- Characters ----

export async function listCharacters(
  userId: string,
  bookId: string,
): Promise<Character[]> {
  await assertBookOwned(userId, bookId);
  return db
    .select()
    .from(character)
    .where(eq(character.bookId, bookId))
    .orderBy(asc(character.orderIndex));
}

export async function createCharacter(
  userId: string,
  bookId: string,
  data: CharacterCreate,
): Promise<Character> {
  await assertBookOwned(userId, bookId);
  const [last] = await db
    .select({ order: max(character.orderIndex) })
    .from(character)
    .where(eq(character.bookId, bookId));
  const [created] = await db
    .insert(character)
    .values({
      id: randomUUID(),
      bookId,
      name: data.name ?? "",
      description: data.description ?? "",
      role: data.role ?? "",
      orderIndex: (last?.order ?? -1) + 1,
    })
    .returning();
  return created!;
}

export async function updateCharacter(
  userId: string,
  bookId: string,
  characterId: string,
  { baseUpdatedAt, ...data }: Versioned<CharacterUpdate>,
): Promise<Character> {
  await assertBookOwned(userId, bookId);
  const row = and(eq(character.id, characterId), eq(character.bookId, bookId));
  const [updated] = await db
    .update(character)
    .set({ ...data, updatedAt: sql`clock_timestamp()` })
    .where(and(row, stillAt(character.updatedAt, baseUpdatedAt)))
    .returning();
  if (updated) return updated;
  const [current] = await db.select().from(character).where(row).limit(1);
  throw current ? Errors.stale(current) : Errors.notFound("Character not found");
}

export async function deleteCharacter(
  userId: string,
  bookId: string,
  characterId: string,
): Promise<void> {
  await assertBookOwned(userId, bookId);
  await db
    .delete(character)
    .where(and(eq(character.id, characterId), eq(character.bookId, bookId)));
}

export async function reorderCharacters(
  userId: string,
  bookId: string,
  ids: string[],
): Promise<void> {
  await assertBookOwned(userId, bookId);
  await db.transaction(async (tx) => {
    const rows = await tx
      .select({ id: character.id })
      .from(character)
      .where(eq(character.bookId, bookId));
    assertFullPermutation(rows.map((r) => r.id), ids);
    for (const [i, id] of ids.entries()) {
      await tx.update(character).set({ orderIndex: i }).where(and(eq(character.id, id), eq(character.bookId, bookId)));
    }
  });
}

// ---- Notes ----

export async function listNotes(
  userId: string,
  bookId: string,
): Promise<Note[]> {
  await assertBookOwned(userId, bookId);
  return db
    .select()
    .from(note)
    .where(eq(note.bookId, bookId))
    .orderBy(asc(note.orderIndex));
}

export async function createNote(
  userId: string,
  bookId: string,
  data: NoteInput,
): Promise<Note> {
  await assertBookOwned(userId, bookId);
  const [last] = await db
    .select({ order: max(note.orderIndex) })
    .from(note)
    .where(eq(note.bookId, bookId));
  const [created] = await db
    .insert(note)
    .values({
      id: randomUUID(),
      bookId,
      title: data.title ?? "",
      content: data.content ?? "",
      orderIndex: (last?.order ?? -1) + 1,
    })
    .returning();
  return created!;
}

export async function updateNote(
  userId: string,
  bookId: string,
  noteId: string,
  { baseUpdatedAt, ...data }: Versioned<NoteInput>,
): Promise<Note> {
  await assertBookOwned(userId, bookId);
  const row = and(eq(note.id, noteId), eq(note.bookId, bookId));
  const [updated] = await db
    .update(note)
    .set({ ...data, updatedAt: sql`clock_timestamp()` })
    .where(and(row, stillAt(note.updatedAt, baseUpdatedAt)))
    .returning();
  if (updated) return updated;
  const [current] = await db.select().from(note).where(row).limit(1);
  throw current ? Errors.stale(current) : Errors.notFound("Note not found");
}

export async function deleteNote(
  userId: string,
  bookId: string,
  noteId: string,
): Promise<void> {
  await assertBookOwned(userId, bookId);
  await db
    .delete(note)
    .where(and(eq(note.id, noteId), eq(note.bookId, bookId)));
}

export async function reorderNotes(
  userId: string,
  bookId: string,
  ids: string[],
): Promise<void> {
  await assertBookOwned(userId, bookId);
  await db.transaction(async (tx) => {
    const rows = await tx
      .select({ id: note.id })
      .from(note)
      .where(eq(note.bookId, bookId));
    assertFullPermutation(rows.map((r) => r.id), ids);
    for (const [i, id] of ids.entries()) {
      await tx.update(note).set({ orderIndex: i }).where(and(eq(note.id, id), eq(note.bookId, bookId)));
    }
  });
}

// ---- Scenes ----
//
// The narrative order is derived: the loose scenes first (no chapter), then
// the chapters in order, the scenes in order inside each (`byNarrativeOrder`).
// A "group" below is what a scene has a place in: one chapter, or the book's
// loose scenes. Places in a group are whole, from 0.

export async function listScenes(
  userId: string,
  bookId: string,
): Promise<Scene[]> {
  await assertBookOwned(userId, bookId);
  return db
    .select()
    .from(scene)
    .where(eq(scene.bookId, bookId))
    .orderBy(...byNarrativeOrder);
}

/**
 * Called first in every transaction that changes a book's scene or chapter
 * orders: they shift or renumber many rows, and two at once deadlock or
 * collide on a position. One at a time per book, on its row; the next sees
 * what this one left.
 */
async function takeTurn(tx: Transaction, bookId: string): Promise<void> {
  await tx.select({ id: book.id }).from(book).where(eq(book.id, bookId)).for("update");
}

/** The scenes of one group of a book: a chapter's, or the loose ones when `chapterId` is null. */
const inGroup = (bookId: string, chapterId: string | null): SQL =>
  and(eq(scene.bookId, bookId), chapterId === null ? isNull(scene.chapterId) : eq(scene.chapterId, chapterId))!;

/** The ids of a group's scenes, in order. */
async function groupIds(tx: Transaction, bookId: string, chapterId: string | null): Promise<string[]> {
  const rows = await tx
    .select({ id: scene.id })
    .from(scene)
    .where(inGroup(bookId, chapterId))
    .orderBy(asc(scene.orderInChapter));
  return rows.map((r) => r.id);
}

/** The first free place at the end of a group. */
async function groupEnd(tx: Transaction, bookId: string, chapterId: string | null): Promise<number> {
  const [end] = await tx
    .select({ place: max(scene.orderInChapter) })
    .from(scene)
    .where(inGroup(bookId, chapterId));
  return (end?.place ?? -1) + 1;
}

/**
 * Moves the scenes of a group at or after `from` by `by` places. A place in
 * a group is UNIQUE and checked row by row: park them in negative slots,
 * then bring them back.
 */
async function shiftGroup(
  tx: Transaction,
  bookId: string,
  chapterId: string | null,
  from: number,
  by: number,
): Promise<void> {
  await tx
    .update(scene)
    .set({ orderInChapter: sql`-1 - ${scene.orderInChapter}` })
    .where(and(inGroup(bookId, chapterId), gte(scene.orderInChapter, from)));
  await tx
    .update(scene)
    .set({ orderInChapter: sql`-1 - ${scene.orderInChapter} + ${by}` })
    .where(and(inGroup(bookId, chapterId), lt(scene.orderInChapter, 0)));
}

/**
 * Puts scenes of the book in a group, in the order given, at the places from
 * `from` on; the places must be free. Returns where each one is now.
 */
async function placeInGroup(
  tx: Transaction,
  bookId: string,
  chapterId: string | null,
  ids: string[],
  from = 0,
): Promise<ScenePlaced[]> {
  const placed = ids.map((id, i) => ({ id, chapterId, orderInChapter: from + i }));
  for (const { id, ...place } of placed) {
    await tx.update(scene).set(place).where(and(eq(scene.id, id), eq(scene.bookId, bookId)));
  }
  return placed;
}

/**
 * The place a new scene takes, the scenes after it in its group shifting one
 * down. After a scene: that scene's chapter, right behind it. `afterSceneId`
 * null: first of the loose scenes, which opens the book. Undefined: the end
 * of the book — of its last chapter, or of the loose scenes when it has none.
 */
async function openSlot(
  tx: Transaction,
  bookId: string,
  afterSceneId: string | null | undefined,
): Promise<ScenePlace> {
  if (afterSceneId === undefined) {
    const [last] = await tx
      .select({ id: chapter.id })
      .from(chapter)
      .where(eq(chapter.bookId, bookId))
      .orderBy(desc(chapter.orderIndex))
      .limit(1);
    const chapterId = last?.id ?? null;
    return { chapterId, orderInChapter: await groupEnd(tx, bookId, chapterId) };
  }

  let place: ScenePlace = { chapterId: null, orderInChapter: 0 };
  if (afterSceneId !== null) {
    const [after] = await tx
      .select({ chapterId: scene.chapterId, orderInChapter: scene.orderInChapter })
      .from(scene)
      .where(and(eq(scene.id, afterSceneId), eq(scene.bookId, bookId)))
      .limit(1);
    if (!after) throw Errors.notFound("Scene to insert after not found");
    place = { chapterId: after.chapterId, orderInChapter: after.orderInChapter + 1 };
  }
  await shiftGroup(tx, bookId, place.chapterId, place.orderInChapter, 1);
  return place;
}

export async function createScene(
  userId: string,
  bookId: string,
  data: SceneCreate,
): Promise<Scene> {
  await assertBookOwned(userId, bookId);
  return db.transaction(async (tx) => {
    await takeTurn(tx, bookId);
    const [last] = await tx
      .select({ chronological: max(scene.chronologicalOrder) })
      .from(scene)
      .where(eq(scene.bookId, bookId));
    const place = await openSlot(tx, bookId, data.afterSceneId);
    const [created] = await tx
      .insert(scene)
      .values({
        id: randomUUID(),
        bookId,
        title: data.title ?? "",
        content: data.content ?? "",
        category: data.category ?? "other",
        beat: data.beat ?? null,
        outline: data.outline ?? true,
        ...place,
        chronologicalOrder: (last?.chronological ?? -1) + 1,
      })
      .returning();
    return created!;
  });
}

export async function updateScene(
  userId: string,
  bookId: string,
  sceneId: string,
  { baseUpdatedAt, ...data }: Versioned<SceneUpdate>,
): Promise<Scene> {
  await assertBookOwned(userId, bookId);
  // A summary describes one text: a new text gets a new one, unless the
  // update brings its own.
  const summary = data.content === undefined || data.summary !== undefined ? {} : { summary: null };
  return db.transaction(async (tx) => {
    const row = and(eq(scene.id, sceneId), eq(scene.bookId, bookId));
    const [updated] = await tx
      .update(scene)
      .set({ ...data, ...summary, updatedAt: sql`clock_timestamp()` })
      .where(and(row, stillAt(scene.updatedAt, baseUpdatedAt)))
      .returning();
    if (updated) return updated;
    const [current] = await tx.select().from(scene).where(row).limit(1);
    throw current ? Errors.stale(current) : Errors.notFound("Scene not found");
  });
}

/** The scene goes, with the proposals that replace it; its chapter stays, even with no scene left. */
export async function deleteScene(
  userId: string,
  bookId: string,
  sceneId: string,
): Promise<SceneDeleteResult> {
  await assertBookOwned(userId, bookId);
  return db.transaction(async (tx) => {
    await takeTurn(tx, bookId);
    // Deleting a scene cascades to whatever replaces it.
    const gone = await tx
      .select({ id: scene.id })
      .from(scene)
      .where(and(eq(scene.bookId, bookId), or(eq(scene.id, sceneId), eq(scene.replaces, sceneId))));
    await tx.delete(scene).where(and(eq(scene.id, sceneId), eq(scene.bookId, bookId)));
    await compactOrders(tx, bookId);
    return { removed: gone.map((s) => s.id) };
  });
}

/**
 * Renumbers the places of every group and the chronological order from 0, in
 * their current sequence, so a deletion leaves no gap. A place in a group is
 * UNIQUE and checked row by row: park everything in negative slots first.
 */
async function compactOrders(tx: Transaction, bookId: string): Promise<void> {
  const rows = await tx
    .select({
      id: scene.id,
      chapterId: scene.chapterId,
      orderInChapter: scene.orderInChapter,
      chronologicalOrder: scene.chronologicalOrder,
    })
    .from(scene)
    .where(eq(scene.bookId, bookId));
  await tx
    .update(scene)
    .set({ orderInChapter: sql`-1 - ${scene.orderInChapter}` })
    .where(eq(scene.bookId, bookId));
  const byChronological = [...rows].sort((a, b) => a.chronologicalOrder - b.chronologicalOrder);
  const chronologicalIndex = new Map(byChronological.map((r, i) => [r.id, i]));
  const placeInItsGroup = new Map<string | null, number>();
  for (const row of [...rows].sort((a, b) => a.orderInChapter - b.orderInChapter)) {
    const place = placeInItsGroup.get(row.chapterId) ?? 0;
    placeInItsGroup.set(row.chapterId, place + 1);
    await tx
      .update(scene)
      .set({ orderInChapter: place, chronologicalOrder: chronologicalIndex.get(row.id)! })
      .where(and(eq(scene.id, row.id), eq(scene.bookId, bookId)));
  }
}

async function bookScenes(tx: Transaction, bookId: string): Promise<Scene[]> {
  return tx.select().from(scene).where(eq(scene.bookId, bookId)).orderBy(...byNarrativeOrder);
}

// ---- Proposals ----
//
// A proposal is a scene in `proposed` status (docs/product/agent.md). The agent
// creates them through proposeScenes — the only way it ever touches the
// table — and the user accepts or discards them. The web lists them with the
// book's scenes, styled as proposals, at the position they would take.

/**
 * Inserts proposals. One replacing a scene lands right after it; a new one
 * lands after `afterSceneId` (null opens the book, undefined appends). Either
 * way it is in the chapter of the scene it follows. Several replacing the
 * same scene are inserted in the order given. Returns the proposals created.
 * No ownership check: the caller is the agent, on a book already authorized.
 */
export async function proposeScenes(
  bookId: string,
  inputs: SceneProposalInput[],
): Promise<Scene[]> {
  return db.transaction(async (tx) => {
    await takeTurn(tx, bookId);
    const created: Scene[] = [];
    for (const input of inputs) {
      const replaced = input.replaces
        ? (await tx
            .select()
            .from(scene)
            .where(and(eq(scene.id, input.replaces), eq(scene.bookId, bookId)))
            .limit(1))[0]
        : undefined;
      if (input.replaces && !replaced) throw Errors.notFound("Scene to replace not found");
      if (replaced?.status === "proposed") {
        throw Errors.badRequest("A proposal cannot replace another proposal");
      }

      // After the replaced scene and after the proposals already queued
      // behind it, in both orders.
      let anchor: string | null | undefined = input.afterSceneId;
      if (replaced) {
        const queued = await tx
          .select({ id: scene.id })
          .from(scene)
          .where(and(eq(scene.bookId, bookId), eq(scene.replaces, replaced.id)))
          .orderBy(...byNarrativeOrder);
        anchor = queued.at(-1)?.id ?? replaced.id;
      }

      const [last] = await tx
        .select({ chronological: max(scene.chronologicalOrder) })
        .from(scene)
        .where(eq(scene.bookId, bookId));
      const place = await openSlot(tx, bookId, anchor);
      const chronologicalOrder =
        replaced && anchor
          ? await openChronologicalSlot(tx, bookId, anchor)
          : (last?.chronological ?? -1) + 1;

      const [row] = await tx
        .insert(scene)
        .values({
          id: randomUUID(),
          bookId,
          title: input.title ?? "",
          content: input.content ?? "",
          category: input.category ?? replaced?.category ?? "other",
          beat: input.beat === undefined ? (replaced?.beat ?? null) : input.beat,
          outline: input.outline ?? true,
          ...place,
          chronologicalOrder,
          status: "proposed",
          replaces: replaced?.id ?? null,
        })
        .returning();
      created.push(row!);
    }
    return created;
  });
}

/** At most this many hits: a word that is everywhere is not a search. */
const SEARCH_LIMIT = 20;

export async function searchScenes(userId: string, bookId: string, query: string): Promise<SceneSearchHit[]> {
  await assertBookOwned(userId, bookId);
  return searchScenesInBook(bookId, query);
}

/**
 * The scenes where the words of `query` appear, the last one as the start of
 * a word, best match first, `simple` configuration on both sides. It reads `scene.search`, the vector of title
 * and text the database keeps with each row (migration 0023; not a column of
 * `schema.ts`, so that no other query carries it): worked out again for every
 * scene of the book at every search, it took 300 ms on a large book, and 2 so.
 * No ownership check: the agent calls it on a book already authorized; the
 * route goes through `searchScenes`.
 */
export async function searchScenesInBook(bookId: string, query: string): Promise<SceneSearchHit[]> {
  const vector = sql`${scene}."search"`;
  // The words are the user's, the last one perhaps unfinished: it matches as the
  // start of a word (`:*`), the ones before it whole. `plainto_tsquery` reads the
  // text as words only, so no character of it acts as an operator; the mark is
  // added to what it wrote, never to the user's text. No word at all (an empty
  // query, punctuation alone) is the empty query, which finds nothing.
  const words = sql`plainto_tsquery('simple', ${query})`;
  const tsquery = sql`(case when numnode(${words}) = 0 then ${words} else (${words}::text || ':*')::tsquery end)`;
  return db
    .select({
      sceneId: scene.id,
      title: scene.title,
      status: scene.status,
      snippet: sql<string>`ts_headline('simple', ${scene.content}, ${tsquery}, 'MaxWords=30, MinWords=15, MaxFragments=2, FragmentDelimiter=" … "')`,
    })
    .from(scene)
    .where(and(eq(scene.bookId, bookId), sql`${vector} @@ ${tsquery}`))
    .orderBy(desc(sql`ts_rank(${vector}, ${tsquery})`), ...byNarrativeOrder)
    .limit(SEARCH_LIMIT);
}

/**
 * The writer saving what it produced into a proposal. No ownership check:
 * the caller is the agent, on a book already authorized. No version either:
 * it writes into the proposal it made in the same turn. A text moves the
 * scene's version; a summary alone does not, or the user typing in a scene
 * Ink has just summarised would be told it was edited somewhere else.
 */
export async function updateSceneContent(
  bookId: string,
  sceneId: string,
  data: Partial<Pick<Scene, "title" | "content" | "summary">>,
): Promise<Scene> {
  const [updated] = await db
    .update(scene)
    .set({ ...data, ...(Object.keys(data).some((k) => k !== "summary") ? { updatedAt: sql`clock_timestamp()` } : {}) })
    .where(and(eq(scene.id, sceneId), eq(scene.bookId, bookId)))
    .returning();
  if (!updated) throw Errors.notFound("Scene not found");
  return updated;
}

/** The chronological slot right after a scene, shifting what follows. */
async function openChronologicalSlot(
  tx: Transaction,
  bookId: string,
  afterSceneId: string,
): Promise<number> {
  const [after] = await tx
    .select({ chronologicalOrder: scene.chronologicalOrder })
    .from(scene)
    .where(and(eq(scene.id, afterSceneId), eq(scene.bookId, bookId)))
    .limit(1);
  if (!after) throw Errors.notFound("Scene to insert after not found");
  const position = after.chronologicalOrder + 1;
  await tx
    .update(scene)
    .set({ chronologicalOrder: sql`${scene.chronologicalOrder} + 1` })
    .where(and(eq(scene.bookId, bookId), gte(scene.chronologicalOrder, position)));
  return position;
}

async function proposalsOwned(
  tx: Transaction,
  userId: string,
  bookId: string,
  ids: string[],
): Promise<Scene[]> {
  await assertBookOwned(userId, bookId);
  if (ids.length === 0) return [];
  const rows = await tx
    .select()
    .from(scene)
    .where(and(eq(scene.bookId, bookId), inArray(scene.id, ids)));
  const proposals = rows.filter((r) => r.status === "proposed");
  if (proposals.length !== ids.length) {
    throw Errors.notFound("Some ids are not proposals of this book");
  }
  return proposals;
}

/**
 * Accepts proposals, and returns the book's scenes since positions change.
 *
 * A new scene just becomes accepted. For proposals replacing a scene, what
 * counts is how many proposals point at it *in all*, not how many are
 * accepted now: exactly one means an edit — its title, content, summary,
 * category and beat are copied into the scene, which keeps id and position, and the
 * proposal goes; two or more mean a split — the accepted ones become the
 * book's scenes in its place, the scene is deleted and the proposals not
 * accepted go with it (cascade). A proposal is already in its chapter: no
 * chapter changes.
 */
export async function acceptProposals(
  userId: string,
  bookId: string,
  ids: string[],
): Promise<Scene[]> {
  return db.transaction(async (tx) => {
    await takeTurn(tx, bookId);
    const proposals = await proposalsOwned(tx, userId, bookId, ids);
    await acceptOwned(tx, bookId, proposals);
    await compactOrders(tx, bookId);
    return bookScenes(tx, bookId);
  });
}

/** The accept itself, on proposals already checked: see `acceptProposals`. */
async function acceptOwned(tx: Transaction, bookId: string, proposals: Scene[]): Promise<void> {
  const inBook = (where: SQL) => and(eq(scene.bookId, bookId), where);
  const byTarget = new Map<string, Scene[]>();
  for (const p of proposals) {
    if (p.replaces) byTarget.set(p.replaces, [...(byTarget.get(p.replaces) ?? []), p]);
  }

  const accepted = proposals.filter((p) => !p.replaces).map((p) => p.id);
  for (const [targetId, chosen] of byTarget) {
    const [pointing] = await tx
      .select({ count: sql<number>`count(*)::int` })
      .from(scene)
      .where(inBook(eq(scene.replaces, targetId)));
    if (pointing?.count === 1) {
      const [edit] = chosen;
      await tx
        .update(scene)
        .set({
          title: edit!.title,
          content: edit!.content,
          summary: edit!.summary,
          category: edit!.category,
          beat: edit!.beat,
          outline: edit!.outline,
          updatedAt: new Date().toISOString(),
        })
        .where(inBook(eq(scene.id, targetId)));
      await tx.delete(scene).where(inBook(eq(scene.id, edit!.id)));
    } else {
      accepted.push(...chosen.map((p) => p.id));
    }
  }

  if (accepted.length > 0) {
    await tx
      .update(scene)
      .set({ status: "accepted", replaces: null, updatedAt: new Date().toISOString() })
      .where(inBook(inArray(scene.id, accepted)));
  }
  // Only now: deleting a replaced scene cascades to whatever still points at it.
  const acceptedSet = new Set(accepted);
  const replaced = [...byTarget].filter(([, chosen]) => chosen.some((p) => acceptedSet.has(p.id))).map(([id]) => id);
  if (replaced.length > 0) await tx.delete(scene).where(inBook(inArray(scene.id, replaced)));
}

/** Deletes proposals, and returns the book's scenes since positions change. */
export async function discardProposals(
  userId: string,
  bookId: string,
  ids: string[],
): Promise<Scene[]> {
  return db.transaction(async (tx) => {
    await takeTurn(tx, bookId);
    const proposals = await proposalsOwned(tx, userId, bookId, ids);
    if (proposals.length > 0) {
      await tx.delete(scene).where(and(eq(scene.bookId, bookId), inArray(scene.id, proposals.map((p) => p.id))));
    }
    await compactOrders(tx, bookId);
    return bookScenes(tx, bookId);
  });
}

/**
 * Replaces a scene with the scenes it decomposes into: the children take her
 * place in her chapter and in the chronological order, in the order given,
 * and she is deleted. One transaction, because a half-applied split leaves
 * the book saying the same thing twice.
 *
 * Returns the book's scenes, since a split moves everything after it.
 */
export async function splitScene(
  userId: string,
  bookId: string,
  sceneId: string,
  parts: SceneSplitPart[],
): Promise<Scene[]> {
  await assertBookOwned(userId, bookId);
  return db.transaction(async (tx) => {
    await takeTurn(tx, bookId);
    const [mother] = await tx
      .select()
      .from(scene)
      .where(and(eq(scene.id, sceneId), eq(scene.bookId, bookId)))
      .limit(1);
    if (!mother) throw Errors.notFound("Scene to split not found");

    // The children fill the mother's slot plus `extra` new ones after it.
    const extra = parts.length - 1;
    await tx.delete(scene).where(and(eq(scene.id, mother.id), eq(scene.bookId, bookId)));

    if (extra > 0) {
      await shiftGroup(tx, bookId, mother.chapterId, mother.orderInChapter + 1, extra);
      // Nothing is unique about the chronological order, so it shifts in place.
      await tx
        .update(scene)
        .set({ chronologicalOrder: sql`${scene.chronologicalOrder} + ${extra}` })
        .where(
          and(
            eq(scene.bookId, bookId),
            gt(scene.chronologicalOrder, mother.chronologicalOrder),
          ),
        );
    }

    await tx.insert(scene).values(
      parts.map((part, i) => ({
        id: randomUUID(),
        bookId,
        title: part.title,
        content: part.content,
        // The children are still that beat, and still that kind of scene.
        category: mother.category,
        beat: mother.beat,
        outline: mother.outline,
        // And still in her chapter, at her place.
        chapterId: mother.chapterId,
        orderInChapter: mother.orderInChapter + i,
        chronologicalOrder: mother.chronologicalOrder + i,
      })),
    );

    return bookScenes(tx, bookId);
  });
}

/** Writes the chronological order. The narrative order is changed by `moveScene`. */
export async function reorderScenes(
  userId: string,
  bookId: string,
  ids: string[],
): Promise<SceneReorderResult> {
  await assertBookOwned(userId, bookId);
  return db.transaction(async (tx) => {
    await takeTurn(tx, bookId);
    const rows = await tx
      .select({ id: scene.id })
      .from(scene)
      .where(eq(scene.bookId, bookId));
    assertFullPermutation(rows.map((r) => r.id), ids);
    for (const [i, id] of ids.entries()) {
      await tx.update(scene).set({ chronologicalOrder: i }).where(and(eq(scene.id, id), eq(scene.bookId, bookId)));
    }
    return { ids };
  });
}

/**
 * Moves a scene in the narrative order: into a chapter (or among the loose
 * scenes), right after a scene of that group, or first. Nothing else changes
 * chapter. Returns where the scenes of the group it left and of the group it
 * joined are now.
 */
export async function moveScene(
  userId: string,
  bookId: string,
  sceneId: string,
  to: SceneMove,
): Promise<ScenePlaced[]> {
  await assertBookOwned(userId, bookId);
  return db.transaction(async (tx) => {
    await takeTurn(tx, bookId);
    const [moved] = await tx
      .select({ chapterId: scene.chapterId })
      .from(scene)
      .where(and(eq(scene.id, sceneId), eq(scene.bookId, bookId)))
      .limit(1);
    if (!moved) throw Errors.notFound("Scene not found");
    if (to.chapterId !== null) await chapterOwned(tx, bookId, to.chapterId);

    const others = async (chapterId: string | null) =>
      (await groupIds(tx, bookId, chapterId)).filter((id) => id !== sceneId);
    const joined = await others(to.chapterId);
    const at = to.afterSceneId === null ? 0 : joined.indexOf(to.afterSceneId) + 1;
    if (to.afterSceneId !== null && at === 0) {
      const [after] = await tx
        .select({ id: scene.id })
        .from(scene)
        .where(and(eq(scene.id, to.afterSceneId), eq(scene.bookId, bookId)))
        .limit(1);
      throw after
        ? Errors.badRequest("afterSceneId must be another scene of the chapter the scene moves to")
        : Errors.notFound("Scene to move after not found");
    }
    joined.splice(at, 0, sceneId);
    const left = moved.chapterId === to.chapterId ? [] : await others(moved.chapterId);

    // A place in a group is UNIQUE and checked row by row: park both groups
    // in negative slots, then write every scene's place.
    for (const chapterId of new Set([moved.chapterId, to.chapterId])) {
      await tx
        .update(scene)
        .set({ orderInChapter: sql`-1 - ${scene.orderInChapter}` })
        .where(inGroup(bookId, chapterId));
    }
    return [
      ...(await placeInGroup(tx, bookId, moved.chapterId, left)),
      ...(await placeInGroup(tx, bookId, to.chapterId, joined)),
    ];
  });
}

// ---- Chapters ----

/** The chapter of this book, or a 404: an id of another book's chapter is no chapter here. */
async function chapterOwned(tx: Transaction, bookId: string, chapterId: string): Promise<ChapterRow> {
  const [row] = await tx
    .select()
    .from(chapter)
    .where(and(eq(chapter.id, chapterId), eq(chapter.bookId, bookId)))
    .limit(1);
  if (!row) throw Errors.notFound("Chapter not found");
  return row;
}

async function bookChapterRows(tx: Transaction, bookId: string): Promise<ChapterRow[]> {
  return tx.select().from(chapter).where(eq(chapter.bookId, bookId)).orderBy(asc(chapter.orderIndex));
}

/**
 * Moves the book's chapters at or after `from` by `by` places. (book_id,
 * order_index) is UNIQUE and checked row by row: park them in negative
 * slots, then bring them back.
 */
async function shiftChapters(tx: Transaction, bookId: string, from: number, by: number): Promise<void> {
  await tx
    .update(chapter)
    .set({ orderIndex: sql`-1 - ${chapter.orderIndex}` })
    .where(and(eq(chapter.bookId, bookId), gte(chapter.orderIndex, from)));
  await tx
    .update(chapter)
    .set({ orderIndex: sql`-1 - ${chapter.orderIndex} + ${by}` })
    .where(and(eq(chapter.bookId, bookId), lt(chapter.orderIndex, 0)));
}

export async function listChapters(userId: string, bookId: string): Promise<ChapterRow[]> {
  await assertBookOwned(userId, bookId);
  return db.select().from(chapter).where(eq(chapter.bookId, bookId)).orderBy(asc(chapter.orderIndex));
}

/**
 * Adds a chapter. From a scene: right after that scene's chapter (first, for
 * a loose scene), taking that scene and the ones after it in its group — a
 * chapter started there. Otherwise empty, at the end of the book.
 */
export async function createChapter(
  userId: string,
  bookId: string,
  data: ChapterCreate,
): Promise<ChapterChange> {
  await assertBookOwned(userId, bookId);
  return db.transaction(async (tx) => {
    await takeTurn(tx, bookId);
    const row = { id: randomUUID(), bookId, kind: data.kind ?? "chapter", title: chapterTitleStored(data.title) };
    if (data.fromSceneId === undefined) {
      const [last] = await tx
        .select({ order: max(chapter.orderIndex) })
        .from(chapter)
        .where(eq(chapter.bookId, bookId));
      await tx.insert(chapter).values({ ...row, orderIndex: (last?.order ?? -1) + 1 });
      return { chapters: await bookChapterRows(tx, bookId), scenes: [] };
    }

    const [from] = await tx
      .select({ chapterId: scene.chapterId, orderInChapter: scene.orderInChapter })
      .from(scene)
      .where(and(eq(scene.id, data.fromSceneId), eq(scene.bookId, bookId)))
      .limit(1);
    if (!from) throw Errors.notFound("Scene to start the chapter at not found");
    const orderIndex =
      from.chapterId === null ? 0 : (await chapterOwned(tx, bookId, from.chapterId)).orderIndex + 1;
    await shiftChapters(tx, bookId, orderIndex, 1);
    await tx.insert(chapter).values({ ...row, orderIndex });
    const taken = await tx
      .select({ id: scene.id })
      .from(scene)
      .where(and(inGroup(bookId, from.chapterId), gte(scene.orderInChapter, from.orderInChapter)))
      .orderBy(asc(scene.orderInChapter));
    const scenes = await placeInGroup(tx, bookId, row.id, taken.map((s) => s.id));
    return { chapters: await bookChapterRows(tx, bookId), scenes };
  });
}

/** Renames a chapter or changes its kind. An empty title is no title. Last write wins: no version is asked. */
export async function updateChapter(
  userId: string,
  bookId: string,
  chapterId: string,
  data: ChapterUpdate,
): Promise<ChapterRow> {
  await assertBookOwned(userId, bookId);
  const [updated] = await db
    .update(chapter)
    .set({
      ...(data.kind ? { kind: data.kind } : {}),
      ...(data.title === undefined ? {} : { title: chapterTitleStored(data.title) }),
      updatedAt: sql`clock_timestamp()`,
    })
    .where(and(eq(chapter.id, chapterId), eq(chapter.bookId, bookId)))
    .returning();
  if (!updated) throw Errors.notFound("Chapter not found");
  return updated;
}

/**
 * Moves chapters: `ids` is every chapter of the book in its new order. Only
 * the chapters' order is written, no scene row: the narrative order follows.
 */
export async function reorderChapters(userId: string, bookId: string, ids: string[]): Promise<ChapterRow[]> {
  await assertBookOwned(userId, bookId);
  return db.transaction(async (tx) => {
    await takeTurn(tx, bookId);
    assertFullPermutation((await bookChapterRows(tx, bookId)).map((c) => c.id), ids);
    // (book_id, order_index) is UNIQUE and checked row by row: park them all in negative slots first.
    await tx.update(chapter).set({ orderIndex: sql`-1 - ${chapter.orderIndex}` }).where(eq(chapter.bookId, bookId));
    for (const [i, id] of ids.entries()) {
      await tx.update(chapter).set({ orderIndex: i }).where(and(eq(chapter.id, id), eq(chapter.bookId, bookId)));
    }
    return bookChapterRows(tx, bookId);
  });
}

/**
 * Deletes a chapter, never its scenes: they join the end of the chapter
 * before it, or the loose scenes when it was the first — where they already
 * are in the narrative order.
 */
export async function deleteChapter(
  userId: string,
  bookId: string,
  chapterId: string,
): Promise<ChapterChange> {
  await assertBookOwned(userId, bookId);
  return db.transaction(async (tx) => {
    await takeTurn(tx, bookId);
    const gone = await chapterOwned(tx, bookId, chapterId);
    const [before] = await tx
      .select({ id: chapter.id })
      .from(chapter)
      .where(and(eq(chapter.bookId, bookId), lt(chapter.orderIndex, gone.orderIndex)))
      .orderBy(desc(chapter.orderIndex))
      .limit(1);
    const joined = before?.id ?? null;
    const scenes = await placeInGroup(
      tx,
      bookId,
      joined,
      await groupIds(tx, bookId, gone.id),
      await groupEnd(tx, bookId, joined),
    );
    await tx.delete(chapter).where(and(eq(chapter.id, gone.id), eq(chapter.bookId, bookId)));
    await shiftChapters(tx, bookId, gone.orderIndex + 1, -1);
    return { chapters: await bookChapterRows(tx, bookId), scenes };
  });
}

import { and, asc, eq, sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db } from "../../db/index.js";
import { importChoiceKey, isProse, type Book, type BookImportInto, type ImportResult } from "@ink/shared";
import { book, chapter, character, note, novelMeta, scene } from "../../db/schema.js";
import { Errors } from "../../lib/errors.js";
import { byNarrativeOrder } from "../novel/narrative-order.js";
import { planImportInto } from "./import-plan.js";

export async function assertBookOwned(
  userId: string,
  bookId: string,
): Promise<Book> {
  const [found] = await db
    .select()
    .from(book)
    .where(and(eq(book.id, bookId), eq(book.ownerId, userId)))
    .limit(1);
  if (!found) {
    throw Errors.notFound("Book not found");
  }
  return found;
}

export async function listBooks(userId: string): Promise<Book[]> {
  return db
    .select()
    .from(book)
    .where(eq(book.ownerId, userId))
    .orderBy(book.createdAt);
}

export async function createBook(
  userId: string,
  title: string,
): Promise<Book> {
  const [created] = await db
    .insert(book)
    .values({ id: randomUUID(), ownerId: userId, title })
    .returning();
  return created!;
}

export async function updateBook(
  userId: string,
  bookId: string,
  title: string,
): Promise<Book> {
  await assertBookOwned(userId, bookId);
  const [updated] = await db
    .update(book)
    .set({ title })
    .where(and(eq(book.id, bookId), eq(book.ownerId, userId)))
    .returning();
  return updated!;
}

export async function deleteBook(userId: string, bookId: string): Promise<void> {
  await assertBookOwned(userId, bookId);
  await db.delete(book).where(and(eq(book.id, bookId), eq(book.ownerId, userId)));
}

/**
 * A folder of the user's files brought into a book of theirs
 * (docs/proposals-design-docs/34-import-into-book.md). The comparison and the
 * write are one transaction on the book as it is stored: while a conflict has
 * no choice nothing is written and the answer is `ask`. New things go after
 * the book's last; a replaced one keeps everything but its text.
 */
export async function importInto(userId: string, bookId: string, data: BookImportInto): Promise<ImportResult> {
  await assertBookOwned(userId, bookId);
  // One plot, one set of instructions: there is no second one to keep.
  if ([{ kind: "plot" as const, title: "" }, { kind: "instructions" as const, title: "" }].some((c) => data.choices[importChoiceKey(c)] === "keepBoth")) {
    throw Errors.badRequest("The plot and the instructions are replaced or skipped");
  }
  return db.transaction(async (tx) => {
    // One change of a book's orders at a time, as every write of scenes and chapters (`takeTurn`, novel.service.ts).
    await tx.select({ id: book.id }).from(book).where(eq(book.id, bookId)).for("update");
    const [meta] = await tx.select().from(novelMeta).where(eq(novelMeta.bookId, bookId)).limit(1);
    const scenes = await tx.select().from(scene).where(eq(scene.bookId, bookId)).orderBy(...byNarrativeOrder);
    const chapters = await tx.select().from(chapter).where(eq(chapter.bookId, bookId)).orderBy(asc(chapter.orderIndex));
    const notes = await tx.select().from(note).where(eq(note.bookId, bookId)).orderBy(asc(note.orderIndex));
    const characters = await tx.select().from(character).where(eq(character.bookId, bookId)).orderBy(asc(character.orderIndex));

    const plan = planImportInto(
      {
        // A proposal is not the book yet: a file is compared with accepted scenes only.
        scenes: scenes.filter((s) => s.status === "accepted"),
        chapters,
        notes,
        characters,
        plot: meta?.plot ?? "",
        instructions: meta?.instructions ?? "",
      },
      data,
      () => randomUUID(),
    );
    if (!plan.answered) return { status: "ask", conflicts: plan.conflicts, same: plan.same };

    const now = { updatedAt: sql`clock_timestamp()` };
    /** The first free place after the last of a list's orders. */
    const after = (orders: number[]) => Math.max(-1, ...orders) + 1;

    // The folder's framework only for a book that has chosen none and holds no scene.
    const takesFramework = (meta?.framework ?? "none") === "none" && scenes.length === 0;
    const metaChange = { ...plan.meta, ...(takesFramework ? { framework: data.framework } : {}) };
    if (!meta) await tx.insert(novelMeta).values({ id: randomUUID(), bookId, ...metaChange });
    else if (Object.keys(metaChange).length > 0) await tx.update(novelMeta).set({ ...metaChange, ...now }).where(eq(novelMeta.bookId, bookId));

    if (plan.characters.add.length > 0) {
      const from = after(characters.map((c) => c.orderIndex));
      await tx.insert(character).values(plan.characters.add.map((c, i) => ({ id: randomUUID(), bookId, ...c, orderIndex: from + i })));
    }
    for (const { id, ...text } of plan.characters.replace) {
      await tx.update(character).set({ ...text, ...now }).where(and(eq(character.id, id), eq(character.bookId, bookId)));
    }

    if (plan.notes.add.length > 0) {
      const from = after(notes.map((n) => n.orderIndex));
      await tx.insert(note).values(plan.notes.add.map((n, i) => ({ id: randomUUID(), bookId, ...n, orderIndex: from + i })));
    }
    for (const { id, content } of plan.notes.replace) {
      await tx.update(note).set({ content, ...now }).where(and(eq(note.id, id), eq(note.bookId, bookId)));
    }

    if (plan.chapters.length > 0) {
      const from = after(chapters.map((c) => c.orderIndex));
      await tx.insert(chapter).values(plan.chapters.map((c, i) => ({ ...c, bookId, orderIndex: from + i })));
    }
    if (plan.scenes.add.length > 0) {
      // A place in a group is unique among all its scenes, the proposals too.
      const next = new Map<string | null, number>();
      const placeIn = (chapterId: string | null): number => {
        const place = next.get(chapterId) ?? after(scenes.filter((s) => s.chapterId === chapterId).map((s) => s.orderInChapter));
        next.set(chapterId, place + 1);
        return place;
      };
      const from = after(scenes.map((s) => s.chronologicalOrder));
      await tx.insert(scene).values(
        // An imported file says nothing of being an outline: its length decides.
        plan.scenes.add.map((s, i) => ({ id: randomUUID(), bookId, ...s, outline: !isProse(s.content), orderInChapter: placeIn(s.chapterId), chronologicalOrder: from + i })),
      );
    }
    // The summary was of the text that goes: none, as when the user changes a scene's text.
    for (const { id, content } of plan.scenes.replace) {
      await tx.update(scene).set({ content, summary: null, outline: !isProse(content), ...now }).where(and(eq(scene.id, id), eq(scene.bookId, bookId)));
    }

    return { status: "done", added: plan.added, replaced: plan.replaced, skipped: plan.skipped };
  });
}

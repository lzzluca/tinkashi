import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { BOOK_INSTRUCTIONS_FULL, BOOK_INSTRUCTIONS_MAX_LENGTH, INK_HEADING, type Character, type Note } from "@ink/shared";
import { db } from "../../db/index.js";
import { character, note, novelMeta } from "../../db/schema.js";
import { register } from "../auth/auth.service.js";
import { createBook } from "../books/books.service.js";
import { createCharacter, createNote, getNovelMeta, upsertNovelMeta } from "../novel/novel.service.js";
import { memoryBook } from "../../test/memory-book-store.js";
import { TEST_PASSWORD } from "../../test/user.js";
import type { BookStore } from "../../engine/ports.js";
import { openBookStore } from "./book-store.js";

// What Ink saves by itself (pitch 32, `32-ink-memory/02`, issue #307): the five writes of BookStore,
// the same cases on this API's store and on the one in memory.

/** A book as a test reaches it beside the store: what it holds, and the user's own save of the instructions. */
interface Bench {
  store: BookStore;
  instructions(): Promise<string>;
  plot(): Promise<string>;
  userSaves(text: string): Promise<void>;
  userSavesPlot(text: string): Promise<void>;
  characters(): Promise<Character[]>;
  notes(): Promise<Note[]>;
}

async function onDatabase(): Promise<Bench & { userId: string; bookId: string }> {
  const user = await register(`${randomUUID()}@test.local`, TEST_PASSWORD);
  const { id: bookId } = await createBook(user.id, "A book");
  return {
    userId: user.id,
    bookId,
    store: await openBookStore(user.id, bookId),
    instructions: async () => (await getNovelMeta(user.id, bookId))?.instructions ?? "",
    plot: async () => (await getNovelMeta(user.id, bookId))?.plot ?? "",
    userSaves: async (text) => {
      const meta = await getNovelMeta(user.id, bookId);
      await upsertNovelMeta(user.id, bookId, { instructions: text, baseUpdatedAt: meta?.updatedAt ?? null });
    },
    userSavesPlot: async (text) => {
      const meta = await getNovelMeta(user.id, bookId);
      await upsertNovelMeta(user.id, bookId, { plot: text, baseUpdatedAt: meta?.updatedAt ?? null });
    },
    characters: () => db.select().from(character).where(eq(character.bookId, bookId)).orderBy(character.orderIndex),
    notes: () => db.select().from(note).where(eq(note.bookId, bookId)).orderBy(note.orderIndex),
  };
}

async function inMemory(): Promise<Bench> {
  const book = memoryBook();
  return {
    store: book.store,
    instructions: async () => book.instructions(),
    plot: async () => book.plot(),
    userSaves: async (text) => book.setInstructions(text),
    userSavesPlot: async (text) => book.setPlot(text),
    characters: async () => book.characters,
    notes: async () => book.notes,
  };
}

const today = () => new Date().toISOString().slice(0, 10);
const inks = (...lines: string[]) => [INK_HEADING, ...lines.map((line) => `- ${today()}: ${line}`)].join("\n");

describe.each([
  ["this API's store", onDatabase],
  ["the store in memory", inMemory],
])("what Ink saves by itself, in %s", (_name, bench) => {
  it("a first line gives a book with no instructions its heading, and the second goes under it, dated today in UTC", async () => {
    const { store, instructions } = await bench();
    const first = await store.addInstruction("The narrator never names the city.");
    expect(first.instructions).toBe(inks("The narrator never names the city."));
    expect(await instructions()).toBe(first.instructions);

    const second = await store.addInstruction("Past tense.");
    expect(second.instructions).toBe(inks("The narrator never names the city.", "Past tense."));
    expect(second.updatedAt).not.toBe(first.updatedAt);
  });

  it("never loses a save of the user's made between two of its own", async () => {
    const { store, instructions, userSaves } = await bench();
    await store.addInstruction("First.");
    await userSaves(`Mine, above.\n\n${inks("First.")}`);
    await store.addInstruction("Second.");
    expect(await instructions()).toBe(`Mine, above.\n\n${inks("First.", "Second.")}`);
  });

  it("is refused when the instructions would pass their limit, with the words the user reads, and nothing is saved", async () => {
    const { store, instructions, userSaves } = await bench();
    const nearlyFull = "x".repeat(BOOK_INSTRUCTIONS_MAX_LENGTH - 20);
    await userSaves(nearlyFull);
    await expect(store.addInstruction("One line too many.")).rejects.toMatchObject({ statusCode: 400, message: BOOK_INSTRUCTIONS_FULL });
    expect(await instructions()).toBe(nearlyFull);
  });

  it("makes a character and a note, last in their lists, and saves into each under its heading, at the foot", async () => {
    // `11-real-book-test/41` (#340): one pattern everywhere Ink saves.
    const { store, characters, notes } = await bench();
    await store.createCharacter({ name: "Bruno", description: "" });
    const anna = await store.createCharacter({ name: "Anna", description: "Tall." });
    expect((await characters()).map((c) => [c.name, c.description])).toEqual([["Bruno", ""], ["Anna", "Tall."]]);

    expect((await store.addCharacterLine(anna.id, "Never lies.")).description).toBe(`Tall.\n\n${inks("Never lies.")}`);
    expect((await store.addCharacterLine(anna.id, "Left-handed.")).description).toBe(`Tall.\n\n${inks("Never lies.", "Left-handed.")}`);
    const bruno = (await characters())[0]!;
    expect((await store.addCharacterLine(bruno.id, "Her brother.")).description).toBe(inks("Her brother."));

    await store.createNote({ title: "First", content: "" });
    const voice = await store.createNote({ title: "Voice", content: "Dry." });
    expect((await notes()).map((n) => n.title)).toEqual(["First", "Voice"]);
    const saved = `Dry.\n\n${INK_HEADING}\n- ${today()}: Short sentences.\n  No metaphors.`;
    expect((await store.addNoteText(voice.id, "Short sentences.\nNo metaphors.")).content).toBe(saved);
    expect((await notes())[1]!.content).toBe(saved);
  });

  it("saves a text into the plot under its heading, a book with no planning data included, and leaves the user's plot above it", async () => {
    // `11-real-book-test/39` (#338).
    const { store, plot, userSavesPlot } = await bench();
    expect((await store.addPlotText("Protagonist: Elena, a pilot.")).plot).toBe(inks("Protagonist: Elena, a pilot."));
    await userSavesPlot(`A woman leaves.\n\n${inks("Protagonist: Elena, a pilot.")}`);
    const second = await store.addPlotText("Desire: to leave.\nAt any cost.");
    expect(second.plot).toBe(`A woman leaves.\n\n${INK_HEADING}\n- ${today()}: Protagonist: Elena, a pilot.\n- ${today()}: Desire: to leave.\n  At any cost.`);
    expect(await plot()).toBe(second.plot);
  });

  it("finds no character and no note that the book does not hold", async () => {
    const { store } = await bench();
    await expect(store.addCharacterLine(randomUUID(), "x")).rejects.toMatchObject({ statusCode: 404 });
    await expect(store.addNoteText(randomUUID(), "x")).rejects.toMatchObject({ statusCode: 404 });
  });
});

describe("what Ink saves by itself, and another book", () => {
  it("reaches no character, no note and no instructions of a book the store is not bound to", async () => {
    const [own, other] = [await onDatabase(), await onDatabase()];
    const anna = await createCharacter(other.userId, other.bookId, { name: "Anna", description: "Hers." });
    const voice = await createNote(other.userId, other.bookId, { title: "Voice", content: "Hers." });
    await other.userSaves("Hers.");

    await expect(own.store.addCharacterLine(anna.id, "Stolen.")).rejects.toMatchObject({ statusCode: 404 });
    await expect(own.store.addNoteText(voice.id, "Stolen.")).rejects.toMatchObject({ statusCode: 404 });
    await own.store.addInstruction("Mine.");

    expect((await other.characters())[0]!.description).toBe("Hers.");
    expect((await other.notes())[0]!.content).toBe("Hers.");
    expect(await other.instructions()).toBe("Hers.");
    expect(await db.$count(novelMeta, eq(novelMeta.bookId, own.bookId))).toBe(1);
  });
});

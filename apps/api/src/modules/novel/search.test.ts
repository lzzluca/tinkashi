import { sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { db } from "../../db/index.js";
import { newUserWithBook } from "../../test/book.js";
import { createScene, proposeScenes, searchScenesInBook, updateScene } from "./novel.service.js";

// The search over a book's scenes (`searchScenes`, and the timeline's search box). Since
// `20-code-review/63` (issue #313) it reads a vector stored with each scene, not one worked
// out again for every scene of the book at every search.

async function book() {
  const owner = await newUserWithBook();
  const add = (title: string, content: string) => createScene(owner.userId, owner.bookId, { title, content });
  return { ...owner, add, search: (query: string) => searchScenesInBook(owner.bookId, query) };
}

describe("the search over a book's scenes", () => {
  it("finds a scene by a word of its text or of its title, whatever its case, with the passage around it", async () => {
    const { add, search } = await book();
    const harbour = await add("The harbour", "Anna walks down at dawn. A red umbrella lies on the quay, forgotten.");
    await add("The station", "The train is late again.");

    expect((await search("UMBRELLA")).map((h) => h.sceneId)).toEqual([harbour.id]);
    expect((await search("harbour")).map((h) => h.title)).toEqual(["The harbour"]);
    expect((await search("umbrella"))[0]!.snippet).toContain("<b>umbrella</b>");
    expect(await search("zebra")).toEqual([]);
  });

  it("asks for every word, and puts first the scene that says them most", async () => {
    const { add, search } = await book();
    await add("Once", "The letter is on the table.");
    const often = await add("Often", "The letter, the letter again, always the letter. Anna reads the letter.");
    await add("Only Anna", "Anna sleeps.");

    expect((await search("letter")).map((h) => h.title)).toEqual(["Often", "Once"]);
    expect((await search("letter Anna")).map((h) => h.sceneId)).toEqual([often.id]);
  });

  it("finds a word by its start: the last word typed may be unfinished, the ones before it are whole", async () => {
    // GitHub issue #326 (11-real-book-test/32).
    const { add, search } = await book();
    const decision = await add("The Decision", "Anna decides to leave the harbour.");
    await add("The station", "The train is late again.");

    expect((await search("Deci")).map((h) => h.sceneId)).toEqual([decision.id]);
    expect((await search("the deci")).map((h) => h.sceneId)).toEqual([decision.id]);
    // The end of a word is not its start, and only the last word is a start.
    expect(await search("cision")).toEqual([]);
    expect(await search("deci the")).toEqual([]);
    // The passage marks the word the start of which was typed.
    expect((await search("harb"))[0]!.snippet).toContain("<b>harbour</b>");
  });

  it("reads the query as words only: operators, quotes and brackets are no error and find nothing they should not", async () => {
    const { add, search } = await book();
    const anna = await add("Anna", "Anna reads the letter.");
    await add("Marco", "Marco sleeps.");

    for (const query of ["&", "|", "!", ":", ":*", "'", "''", "()", "( & ) | !", "", "   ", "<->", "\\"]) {
      expect(await search(query), query).toEqual([]);
    }
    // An operator between words does not act: every word is still asked for.
    expect(await search("anna | marco")).toEqual([]);
    expect(await search("!marco")).toEqual([expect.objectContaining({ title: "Marco" })]);
    expect((await search("anna:* & 'letter'")).map((h) => h.sceneId)).toEqual([anna.id]);
    expect((await search("let'")).map((h) => h.sceneId)).toEqual([anna.id]);
  });

  it("follows the text: an edited scene is found by its new words and no longer by the old ones", async () => {
    const { userId, bookId, add, search } = await book();
    const scene = await add("The quay", "A red umbrella.");
    await updateScene(userId, bookId, scene.id, { content: "A black suitcase.", title: "The pier", baseUpdatedAt: scene.updatedAt });

    expect(await search("umbrella")).toEqual([]);
    expect(await search("quay")).toEqual([]);
    expect((await search("suitcase")).map((h) => h.sceneId)).toEqual([scene.id]);
    expect((await search("pier")).map((h) => h.sceneId)).toEqual([scene.id]);
  });

  it("finds a proposal too, and says it is one; and never a scene of another book", async () => {
    const [mine, other] = [await book(), await book()];
    await other.add("Theirs", "A red umbrella.");
    await proposeScenes(mine.bookId, [{ title: "Proposed", content: "A red umbrella, perhaps." }]);
    expect((await mine.search("umbrella")).map((h) => [h.title, h.status])).toEqual([["Proposed", "proposed"]]);
  });

  it("reads a vector stored with the scene, made by the database from the title and the text", async () => {
    const column = await db.execute<{ data_type: string; is_generated: string }>(
      sql`select data_type, is_generated from information_schema.columns where table_name = 'scene' and column_name = 'search'`,
    );
    expect([...column]).toEqual([{ data_type: "tsvector", is_generated: "ALWAYS" }]);
  });
});

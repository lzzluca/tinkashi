import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import type { Scene } from "@ink/shared";
import { db } from "../../db/index.js";
import { scene } from "../../db/schema.js";
import { register } from "../auth/auth.service.js";
import { createBook } from "../books/books.service.js";
import { createChapter, createScene, proposeScenes } from "../novel/novel.service.js";
import { TEST_PASSWORD } from "../../test/user.js";
import { loadBookSnapshot, loadTimeline, openBookStore } from "./book-store.js";
import type { BookStore } from "../../engine/ports.js";

// This API's BookStore (pitch 26): bound to one book of one user. Three books:
// the store's own, another of the same user, and another user's. Whatever id a
// call is given, it reaches the first only, and it writes only into a proposal.

interface TestBook {
  userId: string;
  bookId: string;
  /** An accepted scene, loose. */
  sceneId: string;
  /** A proposal replacing it. */
  proposalId: string;
}

const TEXT = { title: "Stolen", content: "Overwritten.", summary: "Overwritten.", outline: true };
const NOT_FOUND = { statusCode: 404 };

async function bookOf(userId: string): Promise<TestBook> {
  const { id: bookId } = await createBook(userId, "A book");
  const first = await createScene(userId, bookId, { title: "One", content: "The harbour at dawn." });
  const second = await createScene(userId, bookId, { title: "Two", content: "The harbour at dusk." });
  await createChapter(userId, bookId, { title: "A chapter", fromSceneId: second.id });
  const [replacement] = await proposeScenes(bookId, [{ title: "One, again", content: "Dawn.", replaces: first.id }]);
  await proposeScenes(bookId, [{ title: "Three", content: "Night." }]);
  return { userId, bookId, sceneId: first.id, proposalId: replacement!.id };
}

const newUser = async () => (await register(`${randomUUID()}@test.local`, TEST_PASSWORD)).id;
const row = async (sceneId: string): Promise<Scene | undefined> =>
  (await db.select().from(scene).where(eq(scene.id, sceneId)))[0];
const sceneCount = async (bookId: string) => (await db.select({ id: scene.id }).from(scene).where(eq(scene.bookId, bookId))).length;

let own: TestBook;
/** Books the store is not bound to: another of the same user, and another user's. */
let others: [string, TestBook][];
let store: BookStore;

beforeAll(async () => {
  const userId = await newUser();
  own = await bookOf(userId);
  others = [
    ["another book of the same user", await bookOf(userId)],
    ["another user's book", await bookOf(await newUser())],
  ];
  store = await openBookStore(own.userId, own.bookId);
});

describe("this API's BookStore, bound to one book", () => {
  it("reads the book as the engine loads it: the snapshot, the timeline, the scenes in narrative order", async () => {
    const snapshot = await loadBookSnapshot(own.bookId);
    expect(await store.snapshot()).toEqual(snapshot);
    expect(await store.timeline()).toEqual(await loadTimeline(own.bookId));

    const scenes = await store.scenes();
    expect(scenes).toEqual(snapshot.scenes);
    // The loose scene and the proposal replacing it, then the chapter's: the scene and the proposal appended to it.
    expect(scenes.map((s) => [s.title, s.status])).toEqual([
      ["One", "accepted"],
      ["One, again", "proposed"],
      ["Two", "accepted"],
      ["Three", "proposed"],
    ]);
    expect(scenes.every((s) => s.bookId === own.bookId)).toBe(true);
    expect(snapshot.chapters).toHaveLength(1);
  });

  it("is refused to a user who does not own the book", async () => {
    await expect(openBookStore(await newUser(), own.bookId)).rejects.toMatchObject({ ...NOT_FOUND, message: "Book not found" });
  });

  it("finds no scene of another book: the two writes answer not-found, the delete does nothing, the scene is as it was", async () => {
    for (const [which, other] of others) {
      // The proposal is the one only the filter on the book protects; the accepted scene, for saveSummary.
      for (const sceneId of [other.proposalId, other.sceneId]) {
        const before = await row(sceneId);
        expect(before, which).toBeDefined();
        await expect(store.writeProposal(sceneId, TEXT), which).rejects.toMatchObject(NOT_FOUND);
        await expect(store.saveSummary(sceneId, "Overwritten."), which).rejects.toMatchObject(NOT_FOUND);
        await expect(store.deleteProposal(sceneId), which).resolves.toBeUndefined();
        expect(await row(sceneId), which).toEqual(before);
      }
    }
  });

  it("refuses a proposal that replaces, or follows, a scene of another book, and inserts nothing", async () => {
    for (const [which, other] of others) {
      const counts = [await sceneCount(own.bookId), await sceneCount(other.bookId)];
      await expect(store.proposeScenes([{ title: "x", replaces: other.sceneId }]), which).rejects.toMatchObject(NOT_FOUND);
      await expect(store.proposeScenes([{ title: "x", afterSceneId: other.sceneId }]), which).rejects.toMatchObject(NOT_FOUND);
      expect([await sceneCount(own.bookId), await sceneCount(other.bookId)], which).toEqual(counts);
    }
  });

  it("writes the writer's text into a proposal, and refuses an accepted scene of its own book", async () => {
    const accepted = await row(own.sceneId);
    await expect(store.writeProposal(own.sceneId, TEXT)).rejects.toMatchObject(NOT_FOUND);
    expect(await row(own.sceneId)).toEqual(accepted);

    const before = await row(own.proposalId);
    const text = { title: "One, rewritten", content: "The harbour, rewritten.", summary: "Dawn at the harbour.", outline: false };
    const saved = await store.writeProposal(own.proposalId, text);
    expect(saved).toEqual(await row(own.proposalId));
    expect(saved).toEqual({ ...before, ...text, updatedAt: saved.updatedAt });
    // A timestamp as text, in one format: a later one sorts after.
    expect(saved.updatedAt > before!.updatedAt).toBe(true);
  });

  it("saves a summary and nothing else, without moving the scene's version", async () => {
    const before = await row(own.sceneId);
    const saved = await store.saveSummary(own.sceneId, "Dawn.");
    expect(saved).toEqual({ ...before, summary: "Dawn." });
    expect(await row(own.sceneId)).toEqual(saved);
  });

  it("deletes a proposal, and leaves an accepted scene of its own book", async () => {
    const accepted = await row(own.sceneId);
    await store.deleteProposal(own.sceneId);
    expect(await row(own.sceneId)).toEqual(accepted);

    const [proposal] = await store.proposeScenes([{ title: "To go" }]);
    await store.deleteProposal(proposal!.id);
    expect(await row(proposal!.id)).toBeUndefined();
  });
});

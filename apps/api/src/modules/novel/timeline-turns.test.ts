import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import type { Scene } from "@ink/shared";
import { db } from "../../db/index.js";
import { scene } from "../../db/schema.js";
import { AppError } from "../../lib/errors.js";
import { newUserWithBook } from "../../test/book.js";
import {
  acceptProposals,
  createScene,
  deleteScene,
  discardProposals,
  moveScene,
  proposeScenes,
  reorderScenes,
  splitScene,
} from "./novel.service.js";
import { byNarrativeOrder } from "./narrative-order.js";

// Every operation that moves a book's orders, run at the same moment as
// another in one book (GitHub issue #122, 18-edit-several-scenes/02): none
// fails on a deadlock or a duplicate position, and the orders stay whole.

interface Book {
  userId: string;
  bookId: string;
  /** Six accepted scenes, in narrative order. */
  scenes: Scene[];
  /** Two proposals of new scenes, at the end of the book. */
  proposals: Scene[];
}

async function sixScenesAndTwoProposals(): Promise<Book> {
  const { userId, bookId } = await newUserWithBook();
  const scenes: Scene[] = [];
  for (const title of ["A", "B", "C", "D", "E", "F"]) scenes.push(await createScene(userId, bookId, { title }));
  const proposals = await proposeScenes(bookId, [{ title: "P1" }, { title: "P2" }]);
  return { userId, bookId, scenes, proposals };
}

const timeline = (bookId: string) =>
  db.select().from(scene).where(eq(scene.bookId, bookId)).orderBy(...byNarrativeOrder);

/** The ids in narrative order with the first of them moved to the end, as a drag in the chronological view sends them. */
function firstMovedLast(book: Book): string[] {
  const [first, ...rest] = [...book.scenes, ...book.proposals].map((s) => s.id);
  return [...rest, first!];
}

type Change = (book: Book) => Promise<unknown>;

const createAfter = (i: number, title: string): Change => (b) =>
  createScene(b.userId, b.bookId, { title, afterSceneId: b.scenes[i]!.id });
const append = (title: string): Change => (b) => createScene(b.userId, b.bookId, { title });
const proposeFor = (i: number): Change => (b) => proposeScenes(b.bookId, [{ replaces: b.scenes[i]!.id, title: `New ${i}` }]);
const split = (i: number): Change => (b) =>
  splitScene(b.userId, b.bookId, b.scenes[i]!.id, [
    { title: `${i}.1`, content: "" },
    { title: `${i}.2`, content: "" },
    { title: `${i}.3`, content: "" },
  ]);
const remove = (i: number): Change => (b) => deleteScene(b.userId, b.bookId, b.scenes[i]!.id);
const accept = (i: number): Change => (b) => acceptProposals(b.userId, b.bookId, [b.proposals[i]!.id]);
const discard = (i: number): Change => (b) => discardProposals(b.userId, b.bookId, [b.proposals[i]!.id]);
const reorder: Change = (b) => reorderScenes(b.userId, b.bookId, firstMovedLast(b));
/** A drag in the narrative view: scene `i` goes right after scene `after`, both among the loose scenes. */
const move = (i: number, after: number): Change => (b) =>
  moveScene(b.userId, b.bookId, b.scenes[i]!.id, { chapterId: null, afterSceneId: b.scenes[after]!.id });

/** Eight scenes to start with (six accepted, two proposed): how many each pair leaves. */
const pairs: [name: string, changes: Change[], scenesLeft: number][] = [
  ["a scene created by hand during a proposal's insert", [createAfter(0, "By hand"), proposeFor(3), createAfter(4, "By hand too"), proposeFor(5)], 12],
  ["two scenes created at once after the same scene", [createAfter(2, "One"), createAfter(2, "Two"), createAfter(2, "Three")], 11],
  ["two scenes appended at once", [append("One"), append("Two"), append("Three")], 11],
  ["a split during a proposal's insert", [split(1), proposeFor(4), proposeFor(5)], 12],
  ["two splits at once", [split(1), split(4)], 12],
  ["a split during a scene created by hand", [split(1), createAfter(4, "By hand")], 11],
  ["an accept during a proposal's insert", [accept(0), proposeFor(2), proposeFor(4)], 10],
  ["a discard during a proposal's insert", [discard(0), proposeFor(2), proposeFor(4)], 9],
  ["an accept and a discard at once", [accept(0), discard(1)], 7],
  ["a delete during a proposal's insert", [remove(0), proposeFor(2), proposeFor(4)], 9],
  ["a delete during a scene created by hand", [remove(0), createAfter(3, "By hand"), append("At the end")], 9],
  ["two deletes at once", [remove(0), remove(5)], 6],
  ["a move and a chronological reorder at once, as from two tabs", [move(0, 5), reorder], 8],
  ["two chronological reorders at once", [reorder, reorder], 8],
  ["two moves at once", [move(0, 5), move(4, 1)], 8],
  ["a move during a proposal's insert and a scene created by hand", [move(0, 5), proposeFor(3), createAfter(4, "By hand")], 10],
  ["a move during a delete and a split", [move(0, 5), remove(2), split(3)], 9],
];

function expectWholeOrders(rows: Scene[]): void {
  const positions = rows.map((_, i) => i);
  // Every scene of these books is loose: one group, its places whole.
  expect(rows.map((s) => s.orderInChapter)).toEqual(positions);
  expect(rows.map((s) => s.chronologicalOrder).sort((a, b) => a - b)).toEqual(positions);
}

describe("changes to one book's scene orders at the same moment", () => {
  it.each(pairs)("%s: none fails, and the orders have no gap and no repeat", async (_name, changes, scenesLeft) => {
    const book = await sixScenesAndTwoProposals();

    const results = await Promise.allSettled(changes.map((change) => change(book)));

    expect(results.filter((r) => r.status === "rejected").map((r) => String(r.reason))).toEqual([]);
    const rows = await timeline(book.bookId);
    expect(rows).toHaveLength(scenesLeft);
    expectWholeOrders(rows);
  });

  // A reorder lists every scene of the book. One that takes its turn after a
  // scene was added is refused as stale (400), which is an answer and not a
  // collision; one that goes first is applied. Never a deadlock, never a 500.
  it.each([
    ["a proposal's insert", proposeFor(3)],
    ["a scene created by hand", createAfter(3, "By hand")],
  ])("a reorder during %s: applied or refused as stale, the orders whole either way", async (_name, other) => {
    const book = await sixScenesAndTwoProposals();

    const [reordered, added] = await Promise.allSettled([reorder(book), other(book), other(book)]);

    expect(added!.status).toBe("fulfilled");
    if (reordered!.status === "rejected") {
      expect(reordered!.reason).toBeInstanceOf(AppError);
      expect(reordered!.reason).toMatchObject({ statusCode: 400 });
    }
    const rows = await timeline(book.bookId);
    expect(rows).toHaveLength(10);
    expectWholeOrders(rows);
  });
});

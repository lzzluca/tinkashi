import { describe, expect, it } from "vitest";
import { SLOW_MS } from "../../lib/slow.js";
import { memoryBook } from "../../test/memory-book-store.js";
import { watchBookStore } from "./book-store.js";

/** The engine's reads of a book, timed in the host (GitHub issue #305, 20-code-review/61). */

const SECRET = "Anna finds the letter in the harbour.";

function watched(...ms: number[]) {
  const warned: [Record<string, unknown>, string][] = [];
  const log = { info() {}, error() {}, warn: (details: object, message: string) => void warned.push([details as Record<string, unknown>, message]) };
  // Each read takes the next of `ms`: the clock is read before it and after it.
  let at = 0;
  const readings = ms.flatMap((took) => [at, (at += took)]);
  const { store } = memoryBook(
    [
      { title: "One", content: SECRET },
      { title: "Two", content: "12345" },
    ],
    [{ title: "Voice", content: "Dry." }],
  );
  return { warned, ...watchBookStore(store, log, "book-1", () => readings.shift() ?? at) };
}

describe("a book's snapshot, timed", () => {
  it("is logged once when it is slower than the threshold: how long, how many scenes, how much text, which book, and no text", async () => {
    const { store, warned } = watched(SLOW_MS.snapshot + 50);
    const book = await store.snapshot();
    expect(book.scenes.map((s) => s.title)).toEqual(["One", "Two"]);

    expect(warned).toEqual([
      [{ path: "snapshot", ms: SLOW_MS.snapshot + 50, bookId: "book-1", scenes: 2, characters: SECRET.length + 5 }, "slow: snapshot"],
    ]);
    expect(JSON.stringify(warned)).not.toContain("Anna");
  });

  it("is not logged when it is fast", async () => {
    const { store, warned } = watched(SLOW_MS.snapshot);
    await store.snapshot();
    expect(warned).toEqual([]);
  });

  it("is counted over the turn: one line at its end with how many and their total, only past the turn's threshold", async () => {
    const each = Math.ceil(SLOW_MS["turn snapshots"] / 3) + 1;
    const slow = watched(each, each, each);
    for (let i = 0; i < 3; i++) await slow.store.snapshot();
    slow.report();
    expect(slow.warned.at(-1)).toEqual([{ path: "turn snapshots", ms: each * 3, bookId: "book-1", snapshots: 3 }, "slow: turn snapshots"]);

    const fast = watched(10, 10);
    for (let i = 0; i < 2; i++) await fast.store.snapshot();
    fast.report();
    expect(fast.warned).toEqual([]);
  });
});

describe("a search over a book's scenes, timed", () => {
  it("is logged when slow, with the book and the number of hits, and never with the words searched", async () => {
    const { store, warned } = watched(SLOW_MS.search + 1);
    await store.searchScenes("harbour letter");
    expect(warned).toEqual([[{ path: "search", ms: SLOW_MS.search + 1, bookId: "book-1", hits: expect.any(Number) }, "slow: search"]]);
    expect(JSON.stringify(warned)).not.toContain("harbour");
  });
});

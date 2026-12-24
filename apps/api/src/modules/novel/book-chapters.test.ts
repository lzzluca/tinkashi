import { describe, expect, it } from "vitest";
import {
  bookChapters,
  chaptersFromHeadings,
  inNarrativeOrder,
  type ChapterHeading,
  type ChapterLine,
  type ScenePlace,
} from "@ink/shared";

type Placed = ScenePlace & { id: string; accepted: boolean };

const chapter = (id: string, orderIndex: number, over: Partial<ChapterLine> = {}): ChapterLine => ({
  id,
  kind: "chapter",
  title: null,
  orderIndex,
  ...over,
});
const placed = (id: string, chapterId: string | null, orderInChapter: number, accepted = true): Placed => ({
  id,
  chapterId,
  orderInChapter,
  accepted,
});
const ids = (scenes: readonly { id: string }[]) => scenes.map((s) => s.id);

/** Rows given out of order on purpose: the functions sort, the caller does not. */
const chapters = [chapter("two", 2), chapter("pro", 0, { kind: "prologue", title: "Before" }), chapter("empty", 1)];
const scenes = [
  placed("d", "two", 1),
  placed("b", "pro", 0),
  placed("l2", null, 1),
  placed("c", "two", 0, false),
  placed("l1", null, 0),
];

describe("the narrative order, derived from the chapters", () => {
  it("puts the loose scenes first, then each chapter's scenes in the chapters' order", () => {
    expect(ids(inNarrativeOrder(chapters, scenes))).toEqual(["l1", "l2", "b", "c", "d"]);
    expect(ids(bookChapters(chapters, scenes).loose)).toEqual(["l1", "l2"]);
  });
});

describe("bookChapters, from chapter rows", () => {
  it("returns an empty chapter, and numbers it", () => {
    expect(bookChapters(chapters, scenes).chapters.map((c) => [c.id, c.label, c.name, ids(c.scenes)])).toEqual([
      ["pro", "Prologue", "Before", ["b"]],
      ["empty", "Chapter 1", "Chapter 1", []],
      ["two", "Chapter 2", "Chapter 2", ["c", "d"]],
    ]);
  });

  it("hides the scenes `keep` refuses without renumbering the chapters", () => {
    const { loose, chapters: kept } = bookChapters(chapters, scenes, (s) => s.accepted && s.id !== "b");
    expect(ids(loose)).toEqual(["l1", "l2"]);
    expect(kept.map((c) => [c.label, c.number, ids(c.scenes)])).toEqual([
      ["Prologue", null, []],
      ["Chapter 1", 1, []],
      ["Chapter 2", 2, ["d"]],
    ]);
  });
});

describe("chaptersFromHeadings", () => {
  const heading = (id: string, chapterKind: ChapterHeading["chapterKind"] = null, chapterTitle: string | null = null) => ({
    id,
    chapterKind,
    chapterTitle,
  });
  const headed = [
    heading("a"),
    heading("b", "prologue", "Before"),
    heading("c", "chapter"),
    heading("d"),
    heading("e", "chapter", "The storm"),
  ];

  it("makes a row per heading and places every scene, and bookChapters gives the headings back", () => {
    const rows = chaptersFromHeadings(headed);
    expect(rows.chapters).toEqual([
      { id: "b", kind: "prologue", title: "Before", orderIndex: 0 },
      { id: "c", kind: "chapter", title: null, orderIndex: 1 },
      { id: "e", kind: "chapter", title: "The storm", orderIndex: 2 },
    ]);
    expect(rows.scenes.map((s) => [s.id, s.chapterId, s.orderInChapter])).toEqual([
      ["a", null, 0],
      ["b", "b", 0],
      ["c", "c", 0],
      ["d", "c", 1],
      ["e", "e", 0],
    ]);

    const { loose, chapters: read } = bookChapters(rows.chapters, [...rows.scenes].reverse());
    expect(ids(loose)).toEqual(["a"]);
    // The heading is on the first scene of each chapter, as it was given.
    expect(read.map((c) => ({ id: c.scenes[0]!.id, chapterKind: c.kind, chapterTitle: c.title }))).toEqual(
      headed.filter((s) => s.chapterKind),
    );
    expect(read.map((c) => [c.label, ids(c.scenes)])).toEqual([
      ["Prologue", ["b"]],
      ["Chapter 1", ["c", "d"]],
      ["Chapter 2", ["e"]],
    ]);
  });

  it("names a chapter as the caller says, for rows that need ids of their own", () => {
    const rows = chaptersFromHeadings(headed, (opener) => `chapter-${opener.id}`);
    expect(rows.chapters.map((c) => c.id)).toEqual(["chapter-b", "chapter-c", "chapter-e"]);
    expect(rows.scenes.map((s) => s.chapterId)).toEqual([null, "chapter-b", "chapter-c", "chapter-c", "chapter-e"]);
  });
});

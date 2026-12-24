import { chaptersFromHeadings, type ChapterHeading, type ChapterRow, type NovelMeta, type Scene, isProse } from "@ink/shared";

export const BOOK_ID = "6237b686-cf6b-4fe1-b5f5-290175e17835";

/** A scene as a test writes it: with a heading when it opens a chapter (`chaptered` makes the chapters of them). */
export type HeadedScene = Scene & Partial<ChapterHeading>;

/** A loose scene at place `order` of both orders. */
export const scene = (id: string, order: number, over: Partial<HeadedScene> = {}): HeadedScene => ({
  id,
  bookId: BOOK_ID,
  title: `Scene ${id}`,
  content: "",
  summary: null,
  category: "other",
  beat: null,
  // As a book saved before the flag: a text this short is an outline.
  outline: !isProse(over.content ?? ""),
  chapterId: null,
  orderInChapter: order,
  chronologicalOrder: order,
  status: "accepted",
  replaces: null,
  createdAt: "2026-11-13",
  updatedAt: "2026-11-13",
  ...over,
});

/**
 * Scenes with a heading on each one that opens a chapter, as the store holds
 * a book: the chapter rows, and every scene in its chapter at its place.
 * `order` says the narrative order; the scenes come back in the order given.
 * A chapter's id is `chapter-` and the id of the scene that opens it.
 */
export function chaptered(headed: readonly HeadedScene[]): { chapters: ChapterRow[]; scenes: Scene[] } {
  const inOrder = [...headed].sort((a, b) => a.orderInChapter - b.orderInChapter);
  const { chapters, scenes } = chaptersFromHeadings(inOrder, (opener) => `chapter-${opener.id}`);
  const placed = new Map(scenes.map(({ chapterKind: _kind, chapterTitle: _title, ...s }): [string, Scene] => [s.id, s]));
  return {
    chapters: chapters.map((c) => ({ ...c, bookId: BOOK_ID, createdAt: "2026-11-13", updatedAt: "2026-11-13" })),
    scenes: headed.map((s) => placed.get(s.id)!),
  };
}

/**
 * A book whose exports print two of its four chapters:
 * Chapter 1: a · Chapter 2: no scene · Chapter 3: a proposal only · Chapter 4: c.
 */
export function gapped(): { chapters: ChapterRow[]; scenes: Scene[] } {
  const { chapters, scenes } = chaptered([
    scene("a", 0, { title: "first", content: "One.", chapterKind: "chapter" }),
    scene("p", 1, { title: "maybe", content: "Not the book yet.", chapterKind: "chapter", status: "proposed" }),
    scene("c", 2, { title: "last", content: "Two.", chapterKind: "chapter" }),
  ]);
  const [first, ...rest] = chapters;
  return {
    chapters: [first!, { ...first!, id: "chapter-empty", orderIndex: 1 }, ...rest.map((c) => ({ ...c, orderIndex: c.orderIndex + 1 }))],
    scenes,
  };
}

export const meta = (over: Partial<NovelMeta> = {}): NovelMeta => ({
  id: "m1",
  bookId: BOOK_ID,
  plot: "",
  instructions: "",
  framework: "three_acts",
  createdAt: "2026-11-13",
  updatedAt: "2026-11-13",
  ...over,
});

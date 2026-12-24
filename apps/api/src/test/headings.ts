import { chaptersFromHeadings, type ChapterHeading, type ChapterRow, type Scene } from "@ink/shared";

/** A scene as a test writes it: with a heading when it opens a chapter. */
export type HeadedScene = Scene & Partial<ChapterHeading>;

/**
 * Scenes written in narrative order, a heading on each one that opens a
 * chapter, as a book holds them: the chapter rows, and every scene in its
 * chapter at its place. The same function an import goes through.
 */
export function chaptered(headed: readonly HeadedScene[]): { chapters: ChapterRow[]; scenes: Scene[] } {
  const { chapters, scenes } = chaptersFromHeadings(headed);
  return {
    chapters: chapters.map((c) => ({ ...c, bookId: headed[0]?.bookId ?? "", createdAt: "", updatedAt: "" })),
    scenes: scenes.map(({ chapterKind: _kind, chapterTitle: _title, ...scene }) => scene),
  };
}

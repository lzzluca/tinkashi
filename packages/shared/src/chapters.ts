// ============================================================
// CHAPTERS — a chapter is a row of its own, with its place among the book's
// chapters; a scene holds its chapter and its place in it. The narrative
// order is derived (`inNarrativeOrder`), and what a chapter is called is
// worked out by the one function below (`bookChapters`). A heading on a
// scene is the shape of an import only.
// ============================================================

/**
 * `chapter` is numbered ("Chapter N", counted). The others are the standard
 * unnumbered kinds: named after their kind and never counted, so the chapter
 * after a prologue is Chapter 1.
 */
export const CHAPTER_KINDS = ["chapter", "prologue", "interlude", "epilogue"] as const;
export type ChapterKind = (typeof CHAPTER_KINDS)[number];

export const CHAPTER_KIND_LABELS: Record<ChapterKind, string> = {
  chapter: "Chapter",
  prologue: "Prologue",
  interlude: "Interlude",
  epilogue: "Epilogue",
};

/** What a scene of an import says about chapters: whether one begins on it, and as what. */
export interface ChapterHeading {
  /** The kind of the chapter this scene opens, or null when it opens none. */
  chapterKind: ChapterKind | null;
  /** The chapter's title, when the user gave it one. Always null when `chapterKind` is. */
  chapterTitle: string | null;
}

/** A chapter as it is stored. It may have no scene. */
export interface ChapterRow {
  id: string;
  bookId: string;
  kind: ChapterKind;
  /** The title the user gave it, or null. */
  title: string | null;
  /** Its place among the book's chapters, from 0. */
  orderIndex: number;
  createdAt: string;
  updatedAt: string;
}

/** What ordering and numbering read of a chapter row. */
export type ChapterLine = Pick<ChapterRow, "id" | "kind" | "title" | "orderIndex">;

/** Where a scene is in the narrative order: its chapter, and its place among that chapter's scenes. */
export interface ScenePlace {
  /** Null for a loose scene: in no chapter, which is not an error. */
  chapterId: string | null;
  /** From 0; among the loose scenes when `chapterId` is null. */
  orderInChapter: number;
}

export interface Chapter<S> {
  /** The chapter row's id. */
  id: string;
  kind: ChapterKind;
  /** Its place among the numbered chapters, from 1; null for an unnumbered kind. */
  number: number | null;
  /** What it is called without a title: "Chapter 3", "Prologue". */
  label: string;
  title: string | null;
  /** The title when it has one, otherwise the label. */
  name: string;
  /** Its scenes in order; none for an empty chapter, or when `keep` hides them all. */
  scenes: S[];
}

export interface BookChapters<S> {
  /** Scenes in no chapter: they open the book. */
  loose: S[];
  chapters: Chapter<S>[];
}

/**
 * The scenes in narrative order: the loose ones first, then the chapters in
 * order, the scenes in order inside each. A scene whose chapter is not among
 * `chapters` counts as loose.
 */
export function inNarrativeOrder<S extends ScenePlace>(chapters: readonly ChapterLine[], scenes: readonly S[]): S[] {
  const chapterAt = new Map(chapters.map((c) => [c.id, c.orderIndex]));
  const at = (scene: S) => (scene.chapterId === null ? -1 : (chapterAt.get(scene.chapterId) ?? -1));
  return [...scenes].sort((a, b) => at(a) - at(b) || a.orderInChapter - b.orderInChapter);
}

/**
 * The book as chapters, from the chapter rows and the scenes in any order.
 * Every chapter is returned and every chapter of kind `chapter` is numbered,
 * an empty one included; `keep` then narrows the scenes shown (a filter, a
 * search, accepted scenes only) — so a chapter keeps its number whatever is
 * hidden in it or around it. Leaving out a chapter with no scene is the caller's.
 */
export function bookChapters<S extends ScenePlace>(
  chapters: readonly ChapterLine[],
  scenes: readonly S[],
  keep: (scene: S) => boolean = () => true,
): BookChapters<S> {
  let numbered = 0;
  const listed = [...chapters]
    .sort((a, b) => a.orderIndex - b.orderIndex)
    .map(({ id, kind, title }): Chapter<S> => {
      const number = kind === "chapter" ? ++numbered : null;
      const label = number === null ? CHAPTER_KIND_LABELS[kind] : `${CHAPTER_KIND_LABELS.chapter} ${number}`;
      return { id, kind, number, label, title, name: title ?? label, scenes: [] };
    });
  const byId = new Map(listed.map((c) => [c.id, c]));
  const loose: S[] = [];
  for (const scene of inNarrativeOrder(chapters, scenes)) {
    if (keep(scene)) ((scene.chapterId === null ? undefined : byId.get(scene.chapterId))?.scenes ?? loose).push(scene);
  }
  return { loose, chapters: listed };
}

/**
 * Scenes given in narrative order, a heading on each one that opens a
 * chapter, as chapter rows and scenes that hold their chapter and their place
 * in it: what an import does with its headings. A chapter's id is its opening
 * scene's unless `chapterId` says otherwise.
 */
export function chaptersFromHeadings<S extends Partial<ChapterHeading> & { id: string }>(
  scenes: readonly S[],
  chapterId: (opener: S) => string = (opener) => opener.id,
): { chapters: ChapterLine[]; scenes: (S & ScenePlace)[] } {
  const chapters: ChapterLine[] = [];
  let place = 0;
  const placed = scenes.map((scene) => {
    if (scene.chapterKind) {
      chapters.push({ id: chapterId(scene), kind: scene.chapterKind, title: scene.chapterTitle ?? null, orderIndex: chapters.length });
      place = 0;
    }
    return { ...scene, chapterId: chapters.at(-1)?.id ?? null, orderInChapter: place++ };
  });
  return { chapters, scenes: placed };
}

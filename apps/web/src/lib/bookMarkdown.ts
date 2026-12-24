import { bookChapters, type BookChapters, type ChapterRow, type Scene } from "@ink/shared";
import { withoutMarks } from "./remarkMarks";

// ============================================================
// The book as one text — what a reader gets, not the working copy.
//
// Two steps on purpose. `manuscript` turns the scenes into the book's
// sections (the chapters and the texts under each), and knows nothing of any
// file format; `bookMarkdown` renders that as markdown. Another format
// renders the same manuscript.
// ============================================================

/** A run of scene texts under one chapter heading, or under none before the first. */
export interface ManuscriptSection {
  /** The chapter's title when it has one, otherwise "Chapter N" or its kind; null before the first heading. */
  heading: string | null;
  /** The text of each scene that has any, in narrative order. */
  texts: string[];
}

export interface Manuscript {
  title: string;
  sections: ManuscriptSection[];
}

export interface ManuscriptOptions {
  /** Keep the writer's highlights (`<mark>`) and notes (`<!-- -->`) in the text. Off: the file is the book. */
  keepMarks?: boolean;
}

/** The scene text without the writer's highlights and notes, and without the gaps they leave. */
function withoutMarksOrGaps(text: string): string {
  return withoutMarks(text, { blanksBefore: true }).replace(/\n{3,}/g, "\n\n");
}

/**
 * The chapters the book reads in, and the scenes before the first: accepted
 * scenes only, in narrative order. A chapter with no accepted scene is left
 * out before the chapters are numbered, so the numbers are of what is
 * printed: every export reads the book from here.
 */
export function manuscriptChapters(chapters: readonly ChapterRow[], scenes: readonly Scene[]): BookChapters<Scene> {
  const accepted = scenes.filter((s) => s.status === "accepted");
  const printed = new Set(accepted.map((s) => s.chapterId));
  return bookChapters(chapters.filter((c) => printed.has(c.id)), accepted);
}

/**
 * The book as it reads: accepted scenes only, in narrative order, under the
 * chapters they belong to. Scenes in no chapter come first, under no heading.
 * A scene with no text adds nothing.
 */
export function manuscript(
  title: string,
  chapterRows: readonly ChapterRow[],
  scenes: readonly Scene[],
  { keepMarks = false }: ManuscriptOptions = {},
): Manuscript {
  const { loose, chapters } = manuscriptChapters(chapterRows, scenes);
  const texts = (list: Scene[]) =>
    list.map((s) => (keepMarks ? s.content : withoutMarksOrGaps(s.content)).trim()).filter(Boolean);
  return {
    title,
    sections: [
      ...(texts(loose).length > 0 ? [{ heading: null, texts: texts(loose) }] : []),
      ...chapters.map((c) => ({ heading: c.name, texts: texts(c.scenes) })),
    ],
  };
}

/** Between two scenes of a chapter. */
export const SCENE_BREAK = "* * *";

/** The manuscript as one markdown file: the title, a heading per chapter, a break between scenes. */
export function bookMarkdown({ title, sections }: Manuscript): string {
  const blocks = sections.flatMap(({ heading, texts }) => [
    ...(heading === null ? [] : [`## ${heading}`]),
    ...texts.flatMap((text, i) => (i === 0 ? [text] : [SCENE_BREAK, text])),
  ]);
  return [`# ${title}`, ...blocks].join("\n\n") + "\n";
}

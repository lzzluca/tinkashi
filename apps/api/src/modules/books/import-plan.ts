import {
  chaptersFromHeadings,
  importChoiceKey,
  type BookImportInto,
  type ChapterRow,
  type Character,
  type ImportConflict,
  type Note,
  type Scene,
} from "@ink/shared";
import { chapterTitleStored } from "../novel/chapter-headings.js";

/** What the comparison reads of a book: its accepted scenes in narrative order, its chapters, notes and characters in theirs. */
export interface StoredBook {
  scenes: readonly Pick<Scene, "id" | "title" | "content">[];
  notes: readonly Pick<Note, "id" | "title" | "content">[];
  characters: readonly Pick<Character, "id" | "name" | "description" | "role">[];
  chapters: readonly Pick<ChapterRow, "id" | "kind" | "title">[];
  plot: string;
  instructions: string;
}

type FolderScene = BookImportInto["scenes"][number];
type FolderNote = BookImportInto["notes"][number];
type FolderCharacter = BookImportInto["characters"][number];

/** What an import writes, and what it asks first. Nothing is written while `answered` is false. */
export interface ImportPlan {
  /** Every thing of the folder the book has with another text, once each. */
  conflicts: ImportConflict[];
  /** What the book already has with the same text: never written, never asked. */
  same: ImportConflict[];
  /** False while a conflict has no choice. */
  answered: boolean;
  added: number;
  replaced: number;
  skipped: number;
  /** The chapters to make, in the folder's order: those of the folder that the book does not have and a new scene goes into. */
  chapters: Pick<ChapterRow, "id" | "kind" | "title">[];
  scenes: {
    /** In the folder's order; `chapterId` is a chapter of the book, one of `chapters`, or null for a loose scene. */
    add: (Pick<FolderScene, "title" | "content" | "category" | "beat"> & { chapterId: string | null })[];
    replace: Pick<Scene, "id" | "content">[];
  };
  notes: { add: FolderNote[]; replace: Pick<Note, "id" | "content">[] };
  characters: { add: FolderCharacter[]; replace: Pick<Character, "id" | "description" | "role">[] };
  /** The plot and the instructions the book takes; a key left out is not written. */
  meta: { plot?: string; instructions?: string };
}

/** A title as it is compared: trimmed, without case. */
const folded = (title: string): string => title.trim().toLowerCase();

/** Two texts that differ only by the space around them are the same text. */
const sameText = (a: string, b: string): boolean => a.trim() === b.trim();

/**
 * Compares a folder with the book it is imported into
 * (docs/proposals-design-docs/34-import-into-book.md). No database: the
 * caller reads the book and writes the plan. `newId` names a chapter to make.
 */
export function planImportInto(book: StoredBook, data: BookImportInto, newId: () => string): ImportPlan {
  const conflicts = new Map<string, ImportConflict>();
  const plan: ImportPlan = {
    conflicts: [],
    same: [],
    answered: true,
    added: 0,
    replaced: 0,
    skipped: 0,
    chapters: [],
    scenes: { add: [], replace: [] },
    notes: { add: [], replace: [] },
    characters: { add: [], replace: [] },
    meta: {},
  };

  /** What the user chose for a conflict, noting the conflict on the way; undefined while it is still to ask. */
  const choiceFor = (conflict: ImportConflict) => {
    const key = importChoiceKey(conflict);
    if (!conflicts.has(key)) conflicts.set(key, conflict);
    const choice = data.choices[key];
    if (!choice) plan.answered = false;
    return choice;
  };

  /**
   * Sorts the files of one kind: new ones and "keep both" are added, a
   * replaced one goes to `replace` with the row it replaces. The first row
   * of the book with a title is the one a file is compared with.
   */
  const sortOut = <F, R extends { id: string }>(
    kind: "scene" | "note" | "character",
    files: readonly F[],
    rows: readonly R[],
    titleOf: (item: F | R) => string,
    same: (file: F, row: R) => boolean,
    add: (file: F, title: string) => void,
    replace: (file: F, row: R) => void,
  ): void => {
    const firstRow = new Map<string, R>();
    for (const row of rows) {
      const key = folded(titleOf(row));
      if (key && !firstRow.has(key)) firstRow.set(key, row);
    }
    const taken = new Set([...rows, ...files].map((item) => folded(titleOf(item))));
    for (const file of files) {
      const title = titleOf(file);
      const row = firstRow.get(folded(title));
      if (!row) {
        add(file, title);
        plan.added++;
      } else if (same(file, row)) {
        plan.same.push({ kind, title: title.trim() });
      } else {
        const choice = choiceFor({ kind, title: title.trim() });
        if (choice === "replace") {
          replace(file, row);
          plan.replaced++;
        } else if (choice === "keepBoth") {
          let n = 1;
          while (taken.has(folded(`${title.trim()} (${n})`))) n++;
          const numbered = `${title.trim()} (${n})`;
          taken.add(folded(numbered));
          add(file, numbered);
          plan.added++;
        } else if (choice === "skip") {
          plan.skipped++;
        }
      }
    }
  };

  // ---- Scenes, each in the chapter the folder puts it in ----

  const headed = chaptersFromHeadings(data.scenes.map((s, i) => ({ ...s, id: String(i) })));
  // A chapter of the folder is the book's chapter of the same kind and title; of
  // several with one name, the second of the folder is the second of the book.
  const named = (c: Pick<ChapterRow, "kind" | "title">) => `${c.kind}:${folded(chapterTitleStored(c.title) ?? "")}`;
  const seen = new Map<string, number>();
  const chapterOf = new Map<string, { id: string | null; kind: ChapterRow["kind"]; title: string | null }>();
  for (const c of headed.chapters) {
    const nth = seen.get(named(c)) ?? 0;
    seen.set(named(c), nth + 1);
    const inBook = book.chapters.filter((b) => named(b) === named(c))[nth];
    chapterOf.set(c.id, { id: inBook?.id ?? null, kind: c.kind, title: chapterTitleStored(c.title) });
  }
  /** The id of the chapter a new scene goes into, made on its first scene when the book does not have it. */
  const chapterIdFor = (folderChapterId: string | null): string | null => {
    if (folderChapterId === null) return null;
    const target = chapterOf.get(folderChapterId)!;
    if (target.id === null) {
      target.id = newId();
      plan.chapters.push({ id: target.id, kind: target.kind, title: target.title });
    }
    return target.id;
  };

  sortOut(
    "scene",
    headed.scenes,
    book.scenes,
    (s) => s.title,
    (file, row) => sameText(file.content, row.content),
    ({ content, category, beat, chapterId }, title) =>
      plan.scenes.add.push({ title, content, category, beat, chapterId: chapterIdFor(chapterId) }),
    (file, row) => plan.scenes.replace.push({ id: row.id, content: file.content }),
  );
  sortOut(
    "note",
    data.notes,
    book.notes,
    (n) => n.title,
    (file, row) => sameText(file.content, row.content),
    (file, title) => plan.notes.add.push({ ...file, title }),
    (file, row) => plan.notes.replace.push({ id: row.id, content: file.content }),
  );
  sortOut(
    "character",
    data.characters,
    book.characters,
    (c) => c.name,
    (file, row) => sameText(file.description, row.description) && sameText(file.role, row.role),
    (file, name) => plan.characters.add.push({ ...file, name }),
    (file, row) => plan.characters.replace.push({ id: row.id, description: file.description, role: file.role }),
  );

  // ---- The plot and the instructions: one of each, so replaced or skipped ----

  for (const kind of ["plot", "instructions"] as const) {
    const [theirs, mine] = [data[kind], book[kind]];
    if (!theirs.trim() || sameText(theirs, mine)) continue;
    if (!mine.trim()) {
      plan.meta[kind] = theirs;
      plan.added++;
      continue;
    }
    const choice = choiceFor({ kind, title: "" });
    if (choice === "replace") {
      plan.meta[kind] = theirs;
      plan.replaced++;
    } else if (choice === "skip") {
      plan.skipped++;
    }
  }

  plan.conflicts = [...conflicts.values()];
  return plan;
}

import { strToU8, zipSync } from "fflate";
import {
  CHAPTER_KIND_LABELS,
  CHAPTER_KINDS,
  FRAMEWORKS,
  SCENE_CATEGORIES,
  BOOK_INSTRUCTIONS_MAX_LENGTH,
  type BookImport,
  characterName,
  type ChapterHeading,
  type ChapterKind,
  type ChapterRow,
  type Character,
  type Note,
  type NovelMeta,
  type Scene,
  type SceneCategory,
} from "@ink/shared";
import { manuscriptChapters } from "./bookMarkdown";
import { IMPORT_WORDS, type ImportWordKey } from "./importWords";
import { fold } from "./search";

// ============================================================
// A book as a folder of markdown files — read on import, written on export.
//
// Deterministic on purpose: no model reads the manuscript. A folder with no
// subfolders is the scenes folder: every file in it is a scene. Otherwise two
// layouts, and they mix:
//   - a folder per type, one file per entity (`scene/x.md`): each top-level
//     subfolder gets a role — scenes, characters, notes, plot, or ignored —
//     guessed from its name and confirmed by the user;
//   - a file per type at the root (`scenes.md`, `characters.md`, `notes.md`):
//     one entity per `## ` heading.
// A file inside a folder is never split, so a scene with its own headings
// stays one scene. Chapters: a folder inside the scenes folder is a chapter,
// a heading on its first scene; a scene's front matter can open one too
// (`chapter: its title`, `chapter_kind: prologue`). Nothing is guessed silently — what does not fit is listed
// as skipped. See docs/product/flow.md, "Import".
//
// Export writes the same layout back, one file per entity, scenes numbered
// so the order survives a round trip, and a front matter carrying what a
// filename cannot (category, beat, role, framework, the chapter a scene opens).
// ============================================================

/** A text file, by its path inside the picked folder (root folder stripped). */
export interface ImportFile {
  path: string;
  text: string;
}

export type FolderRole = "scenes" | "characters" | "notes" | "plot" | "ignore";

export interface ScannedFolder {
  name: string;
  files: ImportFile[];
}

export interface FolderScan {
  /** Top-level subfolders, each with every text file under it. */
  folders: ScannedFolder[];
  /** Files sitting at the root of the picked folder. */
  rootFiles: ImportFile[];
  /** How many hidden files were left out: counted, never listed (the user never saw them). */
  hidden: number;
  /** The paths of the files that are not text: listed as not imported. */
  notText: string[];
}

const TEXT_EXTENSIONS = new Set(["md", "markdown", "txt"]);

const isText = (path: string) =>
  TEXT_EXTENSIONS.has(path.slice(path.lastIndexOf(".") + 1).toLowerCase());

/** Hidden files and folders (.git, .obsidian, .DS_Store) are never content. */
const isHidden = (path: string) => path.split("/").some((part) => part.startsWith("."));

/** Groups the picked files by top-level folder. Hidden and non-text files are set aside here. */
export function scanFolder(files: ImportFile[]): FolderScan {
  const folders = new Map<string, ImportFile[]>();
  const rootFiles: ImportFile[] = [];
  let hidden = 0;
  const notText: string[] = [];
  for (const file of files) {
    if (isHidden(file.path)) {
      hidden++;
      continue;
    }
    if (!isText(file.path)) {
      notText.push(file.path);
      continue;
    }
    const slash = file.path.indexOf("/");
    if (slash === -1) {
      rootFiles.push(file);
      continue;
    }
    const folder = file.path.slice(0, slash);
    folders.set(folder, [...(folders.get(folder) ?? []), file]);
  }
  return {
    folders: [...folders].map(([name, list]) => ({ name, files: sortByPath(list) })),
    rootFiles: sortByPath(rootFiles),
    hidden,
    notText: notText.sort(),
  };
}

/** What each word of the table stands for among `keys`, in every language at once, case and accents ignored. */
const meanings = <K extends ImportWordKey>(keys: readonly K[]): Map<string, K> =>
  new Map(
    Object.values(IMPORT_WORDS).flatMap((words) =>
      keys.flatMap((key) => (words[key] ?? []).map((word) => [fold(word), key] as const)),
    ),
  );

const ROLE_WORDS = meanings(["scenes", "characters", "notes", "plot"]);

/**
 * The role a folder's name suggests: a word of the table (`importWords.ts`),
 * in any of its languages. Any other name is "ignore" until the user gives it a role.
 */
export function guessRole(folderName: string): FolderRole {
  return ROLE_WORDS.get(fold(folderName)) ?? "ignore";
}

export interface ImportMapping {
  scan: FolderScan;
  roles: Record<string, FolderRole>;
  /** Path of the file that is the plot; the rest of its folder becomes notes. */
  plotFile: string | null;
}

/**
 * The file behind each entry of the plan, for the preview. A name is the
 * file's path, or `scenes.md › its heading` for an entry of a file per type.
 */
export interface ImportListing {
  /** In the book's order. */
  scenes: string[];
  characters: string[];
  /** A note says why it is one: its underscore, its folder. */
  notes: { name: string; reason: string }[];
  plot: string | null;
  instructions: string | null;
}

export interface ImportPlan {
  book: BookImport;
  files: ImportListing;
  /** Files that will not enter the book, with the reason. */
  skipped: { path: string; reason: string }[];
}

/**
 * Turns the confirmed mapping into what the API takes. A file named `_x.md`
 * in the scenes folder is a note, not a scene: the underscore is the usual
 * way to keep a file of ideas next to the scenes without it being one.
 * A picked folder with no subfolders is itself the scenes folder; the files
 * that mean something at the root (`plot.md`, `scenes.md`…) still do.
 */
export function planImport({ scan, roles, plotFile }: ImportMapping): ImportPlan {
  const book: BookImport = {
    plot: "",
    instructions: "",
    framework: "three_acts",
    characters: [],
    notes: [],
    scenes: [],
  };
  const files: ImportListing = { scenes: [], characters: [], notes: [], plot: null, instructions: null };
  const skipped: ImportPlan["skipped"] = scan.notText.map((path) => ({ path, reason: "not a text file (.md, .markdown, .txt)" }));
  const scenes: ImportedScene[] = [];
  const plain = scan.folders.length === 0;

  // A note keeps its file name whole: "01-06-2025" is a date, not an order.
  const asNote = (file: ImportFile, reason: string, name = file.path) => {
    book.notes.push({ title: nameOf(file.path).replace(/^_+/, ""), content: file.text.trim() });
    files.notes.push({ name, reason });
  };
  const asCharacter = (file: ImportFile, name = file.path) => {
    book.characters.push(readCharacter(file));
    files.characters.push(name);
  };
  // Unlike a scene's or a note's, an empty plot file has no name to keep: nothing of it enters the book.
  const asPlot = (file: ImportFile) => {
    readPlot(book, file);
    files.plot = file.path;
    if (!book.plot) skipped.push({ path: file.path, reason: "empty: the book's plot stays as it is" });
  };
  const inScenesFolder = (file: ImportFile) => {
    if (baseName(file.path).startsWith("_")) asNote(file, "underscore in front of the name");
    else scenes.push(readScene(file));
  };

  for (const file of scan.rootFiles) {
    const name = nameOf(file.path).toLowerCase();
    if (name === "plot" || file.path === plotFile) asPlot(file);
    else if (name === "instructions") {
      const text = file.text.trim();
      // The API refuses the whole import for a text past the field's limit: the file is left out, and said.
      if (text.length > BOOK_INSTRUCTIONS_MAX_LENGTH) {
        skipped.push({
          path: file.path,
          reason: `longer than a book's instructions can be (${BOOK_INSTRUCTIONS_MAX_LENGTH.toLocaleString("en-US")} characters)`,
        });
      } else {
        book.instructions = text;
        files.instructions = file.path;
        if (!text) skipped.push({ path: file.path, reason: "empty: the book's instructions stay as they are" });
      }
    } else if (name === "scenes" || name === "characters" || name === "notes") {
      const { preamble, sections } = splitSections(file.text);
      if (preamble) skipped.push({ path: file.path, reason: "text before the first ## heading" });
      for (const section of sections) {
        const source = `${file.path} › ${nameOf(section.path)}`;
        if (name === "scenes") scenes.push(readScene(section, source));
        else if (name === "characters") asCharacter(section, source);
        else asNote(section, `a heading in ${file.path}`, source);
      }
    } else if (plain) inScenesFolder(file);
    else skipped.push({ path: file.path, reason: "a file at the root, not in a folder" });
  }

  for (const folder of scan.folders) {
    const role = roles[folder.name] ?? "ignore";
    for (const file of folder.files) {
      if (role === "ignore") {
        skipped.push({ path: file.path, reason: "folder ignored" });
      } else if (role === "scenes") {
        inScenesFolder(file);
      } else if (role === "characters") {
        asCharacter(file);
      } else if (role === "notes") {
        asNote(file, "in a notes folder");
      } else if (file.path === plotFile) {
        asPlot(file);
      } else {
        asNote(file, "in the plot folder, not the plot file");
      }
    }
  }

  const ordered = inChapters(scenes);
  book.scenes = ordered.map(({ path: _path, source: _source, ...scene }) => scene);
  files.scenes = ordered.map((scene) => scene.source);
  return { book, files, skipped };
}

// ---- One file, one entity ----

interface WithPath {
  path: string;
}

/**
 * One entity per `## ` heading. Each section becomes a file-like piece whose
 * "path" is its heading, so titles and order fall out of the same code as
 * real files; a section may open with the same front matter a file may.
 * A heading is a name and has no folders: its slashes are kept out of the path.
 */
export function splitSections(text: string): { preamble: string; sections: ImportFile[] } {
  const parts = text.split(/^##\s+(.+)$/m);
  const preamble = parts[0]!.trim();
  const sections: ImportFile[] = [];
  for (let i = 1; i < parts.length; i += 2) {
    sections.push({ path: `${parts[i]!.trim().replaceAll("/", HEADING_SLASH)}.md`, text: parts[i + 1]!.trim() });
  }
  return { preamble, sections };
}

function readPlot(book: BookImport, file: ImportFile): void {
  const { meta, body } = splitFrontMatter(file.text);
  book.plot = body.trim();
  if (meta.framework && isFramework(meta.framework)) book.framework = meta.framework;
}

/** `source` is the name the preview lists the scene under. */
type ImportedScene = BookImport["scenes"][number] & ChapterHeading & WithPath & { source: string };

function readScene(file: ImportFile, source = file.path): ImportedScene {
  const { meta, body } = splitFrontMatter(file.text);
  return {
    path: file.path,
    source,
    title: titleOf(file.path),
    content: body.trim(),
    category: isCategory(meta.category) ? meta.category : "other",
    beat: meta.beat?.trim() || null,
    ...(meta.chapter || meta.chapter_kind
      ? chapterNamed(meta.chapter ?? "", meta.chapter_kind)
      : { chapterKind: null, chapterTitle: null }),
  };
}

// ---- Chapters ----

/** The kinds by the words a folder or a front matter names them with, in the languages of the table. */
const KIND_WORDS = meanings(CHAPTER_KINDS);

/** "Chapter 3", "Capitolo 3": a number the app counts by itself, not a title to keep. */
const NUMBERED_NAME = /^(.+?)\s+\d+$/;

const isNumbered = (title: string): boolean => {
  const word = NUMBERED_NAME.exec(title)?.[1];
  return word !== undefined && KIND_WORDS.get(fold(word)) === "chapter";
};

/**
 * The heading a name stands for. The kind is the one given, or the one the
 * name says ("Prologo"), or a numbered chapter. The name is the title unless
 * it is just what the app would call the chapter anyway ("Chapter 3",
 * "Prologue") — "Prologo" is kept: that is the writer's word for it.
 */
function chapterNamed(name: string, kind?: string): ChapterHeading & { chapterKind: ChapterKind } {
  const title = name.trim();
  const chapterKind: ChapterKind = isChapterKind(kind)
    ? kind
    : (KIND_WORDS.get(fold(title)) ?? "chapter");
  const automatic =
    chapterKind === "chapter"
      ? isNumbered(title)
      : title.toLowerCase() === CHAPTER_KIND_LABELS[chapterKind].toLowerCase();
  return { chapterKind, chapterTitle: title && !automatic ? title : null };
}

const isChapterKind = (value: string | undefined): value is ChapterKind =>
  value !== undefined && (CHAPTER_KINDS as readonly string[]).includes(value);

/** The chapter folder a scene file sits in: the folder right inside the scenes folder, if any. */
const chapterFolderOf = (path: string): string | null => {
  const parts = path.split("/");
  return parts.length > 2 ? parts[1]! : null;
};

/**
 * The scenes in the book's order. Files directly in the scenes folder come
 * first, before any heading; then each chapter folder, by its own number or
 * name, opens a chapter on its first scene. A front matter on that scene
 * names the chapter in the folder's place, title or kind.
 */
function inChapters(scenes: ImportedScene[]): ImportedScene[] {
  const folders = sortByOrderKey(
    [...new Set(scenes.map((s) => chapterFolderOf(s.path)))].filter((f) => f !== null).map((path) => ({ path })),
  );
  const inFolder = (folder: string | null) => sortByOrderKey(scenes.filter((s) => chapterFolderOf(s.path) === folder));
  return [
    ...inFolder(null),
    ...folders.flatMap(({ path: folder }) => {
      const [first, ...rest] = inFolder(folder);
      const fromFolder = chapterNamed(titleOf(folder));
      const opening: ImportedScene = {
        ...first!,
        chapterKind: first!.chapterKind === "chapter" || !first!.chapterKind ? fromFolder.chapterKind : first!.chapterKind,
        chapterTitle: first!.chapterKind ? first!.chapterTitle : fromFolder.chapterTitle,
      };
      return [opening, ...rest];
    }),
  ];
}

function readCharacter(file: ImportFile): BookImport["characters"][number] {
  const { meta, body } = splitFrontMatter(file.text);
  return { name: nameOf(file.path), description: body.trim(), role: meta.role?.trim() ?? "" };
}

/**
 * `key: value` lines between two `---` lines at the top of the file. Values
 * are plain strings; nothing else is parsed, which is the point.
 */
export function splitFrontMatter(text: string): { meta: Record<string, string>; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (!match) return { meta: {}, body: text };
  const meta: Record<string, string> = {};
  for (const line of match[1]!.split(/\r?\n/)) {
    const colon = line.indexOf(":");
    if (colon > 0) meta[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }
  return { meta, body: text.slice(match[0].length) };
}

const isCategory = (value: string | undefined): value is SceneCategory =>
  value !== undefined && (SCENE_CATEGORIES as readonly string[]).includes(value);

const isFramework = (value: string): value is NovelMeta["framework"] =>
  (FRAMEWORKS as readonly string[]).includes(value);

// ---- Names and order ----

const baseName = (path: string) => path.slice(path.lastIndexOf("/") + 1);

/** A leading number, however it is punctuated: "1. intro", "03-x", "12_y". */
const ORDER_PREFIX = /^(\d+)[\s.\-_)]*/;

/** A slash of a `## ` heading inside its pseudo-path. No path of a real file has this character. */
const HEADING_SLASH = "\u0000";

/** The file name without its extension. */
const nameOf = (path: string) => baseName(path).replace(/\.[^.]+$/, "").replaceAll(HEADING_SLASH, "/");

/** A scene's title: the file name without its extension and ordering prefix. */
export function titleOf(path: string): string {
  const name = nameOf(path);
  return name.replace(ORDER_PREFIX, "").trim() || name;
}

/**
 * Numbered files first, by their number; the rest after, alphabetically —
 * a scene "waiting to be placed" sorts behind the ones already placed.
 */
function sortByOrderKey<T extends WithPath>(items: T[]): T[] {
  const key = (item: T) => {
    const m = ORDER_PREFIX.exec(baseName(item.path));
    return m ? Number(m[1]) : Number.POSITIVE_INFINITY;
  };
  return [...items].sort(
    (a, b) => key(a) - key(b) || a.path.localeCompare(b.path, undefined, { numeric: true }),
  );
}

const sortByPath = (files: ImportFile[]) =>
  [...files].sort((a, b) => a.path.localeCompare(b.path, undefined, { numeric: true }));

// ---- Export ----

export interface BookFiles {
  title: string;
  meta: NovelMeta | null;
  characters: Character[];
  notes: Note[];
  chapters: ChapterRow[];
  scenes: Scene[];
}

/** A file name that any filesystem accepts, from an entity's title. */
export function fileName(title: string, fallback: string): string {
  const safe = title.trim().replace(/[\\/:*?"<>|]/g, "-").replace(/\s+/g, " ");
  return safe || fallback;
}

function frontMatter(fields: Record<string, string | null | undefined>): string {
  const lines = Object.entries(fields)
    .filter((entry): entry is [string, string] => !!entry[1])
    .map(([k, v]) => `${k}: ${v}`);
  return lines.length > 0 ? `---\n${lines.join("\n")}\n---\n` : "";
}

/**
 * The book as a folder, zipped: `plot.md`, `instructions.md`, one file per
 * character, note and scene. Scenes are numbered by narrative order, so the
 * order survives a round trip; category, beat and the chapter that begins at
 * a scene travel as front matter. A chapter with no accepted scene is not in
 * the files.
 */
export function exportBookZip(book: BookFiles): Uint8Array {
  const files: Record<string, Uint8Array> = {};
  // Two notes titled "Ideas" must not become one file.
  const put = (path: string, text: string) => {
    let unique = path;
    for (let n = 2; unique in files; n++) unique = path.replace(/\.md$/, ` (${n}).md`);
    files[unique] = strToU8(text);
  };

  put("plot.md", frontMatter({ framework: book.meta?.framework }) + (book.meta?.plot ?? ""));
  // The book's own, where Ink's memory of it lives. The account's are not the book's.
  put("instructions.md", book.meta?.instructions ?? "");

  book.characters.forEach((c) =>
    put(
      `characters/${fileName(c.name, characterName(c))}.md`,
      frontMatter({ role: c.role }) + c.description,
    ),
  );
  book.notes.forEach((n, i) => put(`notes/${fileName(n.title, `note-${i + 1}`)}.md`, n.content));

  // A proposal is not the book yet: only accepted scenes are exported, under
  // the chapters the other exports print.
  const { loose, chapters } = manuscriptChapters(book.chapters, book.scenes);
  const scenes = [...loose, ...chapters.flatMap((c) => c.scenes)];
  // The chapter that begins at a scene, under the name the timeline gives it.
  const opened = new Map(chapters.map((c) => [c.scenes[0]!.id, c]));
  const width = String(scenes.length).length;
  scenes.forEach((s, i) => {
    const number = String(i + 1).padStart(width, "0");
    const chapter = opened.get(s.id);
    put(
      `scenes/${number}. ${fileName(s.title, "untitled")}.md`,
      frontMatter({
        category: s.category,
        beat: s.beat,
        chapter: chapter?.name,
        chapter_kind: chapter && chapter.kind !== "chapter" ? chapter.kind : null,
      }) + s.content,
    );
  });

  return zipSync(files, { level: 6 });
}

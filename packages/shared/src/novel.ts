// ============================================================
// NOVEL — single source of truth for planning enums, framework
// beats and the entity shapes the API returns.
// Used by the DB schema (pgEnum), API validation (zod) and the web.
// ============================================================

import type { ChapterHeading, ChapterRow, ScenePlace } from "./chapters";

export const SCENE_CATEGORIES = [
  "plot_twist",
  "character_intro",
  "clue",
  "climax",
  "resolution",
  "exposition",
  "rising_action",
  "falling_action",
  "flashback",
  "foreshadowing",
  "other",
] as const;
export type SceneCategory = (typeof SCENE_CATEGORIES)[number];

export const FRAMEWORKS = [
  "none",
  "three_acts",
  "hero_journey",
  "save_the_cat",
  "save_the_cat_beats",
] as const;
export type Framework = (typeof FRAMEWORKS)[number];

export const SCENE_ORDERS = ["narrative", "chronological"] as const;
export type SceneOrder = (typeof SCENE_ORDERS)[number];

/**
 * A proposal is a real scene the agent created in `proposed` status; it only
 * becomes part of the book when the user accepts it. The agent never creates
 * anything else — see `docs/product/agent.md`, "Proposals are scenes".
 */
export const SCENE_STATUSES = ["proposed", "accepted"] as const;
export type SceneStatus = (typeof SCENE_STATUSES)[number];

// ---- Framework beats ----

/** A beat spans [startPercent, endPercent) of the scene list. */
export interface Beat {
  label: string;
  startPercent: number;
  endPercent: number;
}

export const FRAMEWORK_BEATS: Record<Framework, readonly Beat[]> = {
  none: [],
  three_acts: [
    { label: "Act I – Setup", startPercent: 0, endPercent: 25 },
    { label: "Act II – Confrontation", startPercent: 25, endPercent: 75 },
    { label: "Act III – Resolution", startPercent: 75, endPercent: 100 },
  ],
  hero_journey: [
    { label: "Ordinary World", startPercent: 0, endPercent: 10 },
    { label: "Call to Adventure", startPercent: 10, endPercent: 15 },
    { label: "Refusal of the Call", startPercent: 15, endPercent: 20 },
    { label: "Meeting the Mentor", startPercent: 20, endPercent: 25 },
    { label: "Crossing the Threshold", startPercent: 25, endPercent: 30 },
    { label: "Tests, Allies, Enemies", startPercent: 30, endPercent: 45 },
    { label: "Approach", startPercent: 45, endPercent: 55 },
    { label: "Ordeal", startPercent: 55, endPercent: 60 },
    { label: "Reward", startPercent: 60, endPercent: 65 },
    { label: "The Road Back", startPercent: 65, endPercent: 75 },
    { label: "Resurrection", startPercent: 75, endPercent: 90 },
    { label: "Return with the Elixir", startPercent: 90, endPercent: 100 },
  ],
  save_the_cat: [
    { label: "Opening Image", startPercent: 0, endPercent: 10 },
    { label: "Theme Stated", startPercent: 10, endPercent: 15 },
    { label: "Set-Up", startPercent: 15, endPercent: 20 },
    { label: "Save the Cat", startPercent: 20, endPercent: 25 },
    { label: "The Catalyst", startPercent: 25, endPercent: 30 },
    { label: "Debate", startPercent: 30, endPercent: 37 },
    { label: "Break into Two", startPercent: 37, endPercent: 42 },
    { label: "B Story", startPercent: 42, endPercent: 50 },
    { label: "Fun and Games", startPercent: 50, endPercent: 62 },
    { label: "Midpoint", startPercent: 62, endPercent: 67 },
    { label: "Bad Guys Close In", startPercent: 67, endPercent: 75 },
    { label: "All Is Lost", startPercent: 75, endPercent: 80 },
    { label: "Dark Night of the Soul", startPercent: 80, endPercent: 85 },
    { label: "Break into Three", startPercent: 85, endPercent: 88 },
    { label: "Finale", startPercent: 88, endPercent: 95 },
    { label: "Final Image", startPercent: 95, endPercent: 100 },
  ],
  save_the_cat_beats: [
    { label: "Opening Image (1%)", startPercent: 0, endPercent: 2 },
    { label: "Theme Stated (5%)", startPercent: 2, endPercent: 7 },
    { label: "Set-Up (1-10%)", startPercent: 7, endPercent: 10 },
    { label: "Catalyst (10%)", startPercent: 10, endPercent: 12 },
    { label: "Debate (10-20%)", startPercent: 12, endPercent: 20 },
    { label: "Break into Two (20%)", startPercent: 20, endPercent: 22 },
    { label: "B Story (22%)", startPercent: 22, endPercent: 30 },
    { label: "Fun and Games (30-50%)", startPercent: 30, endPercent: 50 },
    { label: "Midpoint (50%)", startPercent: 50, endPercent: 52 },
    { label: "Bad Guys Close In (50-75%)", startPercent: 52, endPercent: 75 },
    { label: "All Is Lost (75%)", startPercent: 75, endPercent: 78 },
    { label: "Dark Night of the Soul (75-80%)", startPercent: 78, endPercent: 80 },
    { label: "Break into Three (80%)", startPercent: 80, endPercent: 82 },
    { label: "Finale (80-99%)", startPercent: 82, endPercent: 99 },
    { label: "Final Image (99-100%)", startPercent: 99, endPercent: 100 },
  ],
};

/** Position of the scene at `index` as a percentage: first = 0, last = 100. */
export function scenePercent(index: number, totalScenes: number): number {
  return (index / Math.max(totalScenes - 1, 1)) * 100;
}

/**
 * The beat containing `percent`. Ranges are end-exclusive, except the final
 * beat, which also holds 100% (the last scene).
 *
 * Positional only: it says where in the book a scene sits, never which beat
 * the scene *does* — that is `scene.beat`, which only the user sets.
 */
export function beatAt(percent: number, beats: readonly Beat[]): Beat | undefined {
  return beats.find(
    (b) =>
      percent >= b.startPercent &&
      (percent < b.endPercent || b.endPercent === 100),
  );
}

/** The beat labels of `framework`, in order. */
export function beatLabels(framework: Framework): string[] {
  return FRAMEWORK_BEATS[framework].map((b) => b.label);
}

/**
 * A `scene.beat` is valid while its label belongs to the active framework.
 * Storing the label (not an index or an id) makes staleness self-detecting:
 * switching framework leaves the old labels in place, unused and reported,
 * and switching back revalidates them.
 */
export function isBeatStale(beat: string, framework: Framework): boolean {
  return !FRAMEWORK_BEATS[framework].some((b) => b.label === beat);
}

// ---- Entities, as returned by the API (timestamps are ISO strings) ----

export interface PublicUser {
  id: string;
  email: string;
  authProvider: string;
  createdAt: string;
}

/**
 * The longest text of instructions an account holds, in UTF-16 code units (a
 * string's `length`, and what a textarea's `maxLength` counts).
 */
export const INSTRUCTIONS_MAX_LENGTH = 2000;
/**
 * A book's instructions hold more: what Ink remembers of the book lives in
 * them (pitch 32). Counted the same way.
 */
export const BOOK_INSTRUCTIONS_MAX_LENGTH = 200_000;
/** Past this length the field says what the text costs: it is sent with every call of a turn. */
export const BOOK_INSTRUCTIONS_COST_LENGTH = 10_000;
/** What the user, and Ink, are told of a book's instructions at their limit. */
export const BOOK_INSTRUCTIONS_FULL = "These instructions are full: remove something before adding more.";

/** The account's instructions for the writer and the reviewer, plain text. */
export interface AccountInstructions {
  instructions: string;
  updatedAt: string;
}

/**
 * A save says which version of the row it started from: the `updatedAt` the
 * client was given, sent back as it came. The server saves only over that
 * version and answers 409 with `StaleSave` otherwise, so a tab or a device
 * showing an old text never overwrites a newer one unseen.
 */
export type Versioned<T, Base = string> = T & { baseUpdatedAt: Base };

/** The `details` of a 409 on a save: the row as it is now. */
export interface StaleSave<T> {
  current: T;
}

export interface Book {
  id: string;
  ownerId: string;
  title: string;
  createdAt: string;
}

export interface NovelMeta {
  id: string;
  bookId: string;
  plot: string;
  /** The user's instructions for the prose of this book, plain text. */
  instructions: string;
  framework: Framework;
  createdAt: string;
  updatedAt: string;
}

export interface Character {
  id: string;
  bookId: string;
  name: string;
  description: string;
  role: string;
  orderIndex: number;
  createdAt: string;  updatedAt: string;
}

export interface Note {
  id: string;
  bookId: string;
  title: string;
  content: string;
  orderIndex: number;
  createdAt: string;  updatedAt: string;
}

/** A scene is in a chapter or loose, at a place: see `ScenePlace` and `bookChapters`. */
export interface Scene extends ScenePlace {
  id: string;
  bookId: string;
  title: string;
  /** What happens in the scene: the user's own text. */
  content: string;
  /**
   * One sentence on what happens, for the agent's index of the book. Saved
   * by the writer with its text, generated for prose that has none, null
   * again whenever the user changes the content.
   */
  summary: string | null;
  category: SceneCategory;
  /**
   * The beat this scene does inside the active framework, as its label
   * string, or null — most scenes carry no beat, which is normal, not a gap.
   * Set by the user only; the agent proposes, it never writes.
   */
  beat: string | null;
  /**
   * Whether the scene's text is an outline (what happens, in a few lines)
   * rather than prose. Ink sets it when it outlines or writes a scene; the
   * user can change it on any scene. A new scene starts as an outline.
   */
  outline: boolean;
  chronologicalOrder: number;
  status: SceneStatus;
  /**
   * For a proposal: the accepted scene it replaces, or null for a new one.
   * One proposal replacing a scene is an edit of it; several are a split.
   * Always null on an accepted scene.
   */
  replaces: string | null;
  createdAt: string;
  updatedAt: string;
}

// ---- Request payloads (derived from the entities above) ----

export type NovelMetaUpdate = Partial<Pick<NovelMeta, "plot" | "instructions" | "framework">>;
/** A character may be made with nothing: it opens empty and is named after. */
export type CharacterCreate = Partial<Pick<Character, "name" | "description" | "role">>;
export type CharacterUpdate = CharacterCreate;
/** What a character goes by: its name, or "Unnamed" while it has none. */
export const characterName = (character: Pick<Character, "name">): string => character.name.trim() || "Unnamed";
export type NoteInput = Partial<Pick<Note, "title" | "content">>;
export type SceneCreate = Partial<Pick<Scene, "title" | "content" | "category" | "beat" | "outline">> & {
  /**
   * Where the scene goes in the narrative order: after this scene, or first
   * when null. Leave it out to append at the end. The chronological order
   * always appends — only the user says when things happen in the story.
   */
  afterSceneId?: string | null;
};
/** The summary is the user's to edit too; a new content without one clears it. */
export type SceneUpdate = SceneCreate &
  Partial<Pick<Scene, "chronologicalOrder" | "summary">>;

/**
 * One of the scenes a split turns its mother into. Category and beat are not
 * given: the children inherit the mother's — they are still that beat, and a
 * category is one click to change afterwards.
 */
export type SceneSplitPart = Pick<Scene, "title" | "content">;

/**
 * A scene the agent proposes. It lands right after the scene it replaces, or
 * after `afterSceneId` (null opens the book, undefined appends) for a new one.
 * Category and beat are taken from the replaced scene when not given.
 */
export type SceneProposalInput = Partial<Pick<Scene, "title" | "content" | "category" | "beat" | "outline">> & {
  replaces?: string | null;
  afterSceneId?: string | null;
};

/** Proposals accepted or discarded together; ids of `proposed` scenes. */
export interface ProposalDecision {
  ids: string[];
}

/**
 * The answer to deleting a scene: what changed, never the scenes' text.
 * `removed` holds the scene and whatever went with it (the proposals that
 * replaced it). The scenes left close up, each in its chapter and in the
 * chronological order; the chapter stays, even with no scene left.
 */
export interface SceneDeleteResult {
  removed: string[];
}

/**
 * The answer to reordering the scenes in the chronological order: `ids` in
 * that order, each scene's position being its index. The narrative order is
 * changed by a move (`SceneMove`).
 */
export interface SceneReorderResult {
  ids: string[];
}

/**
 * Where a scene moves to in the narrative order (`POST
 * /novel/:bookId/scenes/:sceneId/move`): a chapter, or the loose scenes with
 * null, right after `afterSceneId`, a scene of that group, or first with null.
 */
export interface SceneMove {
  chapterId: string | null;
  afterSceneId: string | null;
}

/** A scene and where it is now: what a move or a change of chapters answers, never the scene's text. */
export type ScenePlaced = ScenePlace & { id: string };

/**
 * A new chapter. With `fromSceneId` it comes right after that scene's chapter
 * (first, for a loose scene) and takes that scene and the ones after it in
 * its group; without, it is empty, at the end of the book.
 */
export type ChapterCreate = Partial<Pick<ChapterRow, "kind" | "title">> & { fromSceneId?: string };
export type ChapterUpdate = Partial<Pick<ChapterRow, "kind" | "title">>;

/** The answer to adding or deleting a chapter: every chapter of the book, and the scenes that changed place. */
export interface ChapterChange {
  chapters: ChapterRow[];
  scenes: ScenePlaced[];
}

/**
 * A scene found by `GET /novel/:bookId/scenes/search?q=`: full-text search
 * over title and content, words as written (no stemming: the book's language
 * is not known), best match first. The same search serves the timeline's
 * search box and the agent's `searchScenes` tool.
 */
export interface SceneSearchHit {
  sceneId: string;
  title: string;
  status: SceneStatus;
  /** The passage around the matched words, matches wrapped in <b>…</b>. */
  snippet: string;
}

/**
 * Splitting a scene is the same operation at every level: a plan is a coarse
 * scene, refined until it is small enough to be written. The children take the
 * mother's place in both orders and the mother is gone — see
 * `docs/product/flow.md`.
 */
export interface SceneSplit {
  scenes: SceneSplitPart[];
}

/**
 * A folder of the user's files, as the importer sends it. The web reads the
 * folder and maps it — deterministically, the user confirming every mapping —
 * and the API writes it into a book of theirs in one transaction
 * (`BookImportInto`). Scenes are in narrative order.
 */
export interface BookImport {
  plot: string;
  /** The book's instructions; empty when the files hold none. */
  instructions: string;
  framework: Framework;
  characters: Pick<Character, "name" | "description" | "role">[];
  notes: Pick<Note, "title" | "content">[];
  /** A scene may open a chapter; left out, it opens none. */
  scenes: (Pick<Scene, "title" | "content" | "category" | "beat"> & Partial<ChapterHeading>)[];
}

/** What the user chose for one thing of the folder that the book already has with another text. */
export const IMPORT_CHOICES = ["replace", "keepBoth", "skip"] as const;
export type ImportChoice = (typeof IMPORT_CHOICES)[number];

export type ImportKind = "scene" | "note" | "character" | "plot" | "instructions";

/** One thing of the folder that is already in the book. `title` is empty for the plot and the instructions. */
export interface ImportConflict {
  kind: ImportKind;
  title: string;
}

/** The key of a conflict's choice: a title is compared trimmed and without case. */
export const importChoiceKey = ({ kind, title }: ImportConflict): string => `${kind}:${title.trim().toLowerCase()}`;

/** A folder imported into a book the user owns: `POST /api/books/:bookId/import`. */
export interface BookImportInto extends BookImport {
  /** By `importChoiceKey`; a conflict with no key here is still to ask. */
  choices: Record<string, ImportChoice>;
}

/**
 * `ask`: a conflict has no choice, and nothing was written. `done`: the book
 * was written once; `same` things (already in the book with the same text)
 * are in none of the counts.
 */
export type ImportResult =
  | { status: "ask"; conflicts: ImportConflict[]; same: ImportConflict[] }
  | { status: "done"; added: number; replaced: number; skipped: number };

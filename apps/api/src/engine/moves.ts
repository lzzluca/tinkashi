import type { SceneMove } from "@ink/shared";
import { chapterByHandle, numberOf, sceneByHandle, type BookSnapshot, type Timeline } from "./book-snapshot.js";

// ============================================================
// Where a move of Ink's lands, worked out from a Book snapshot: pure, no
// write. What comes out is what the user's own move sends (a chapter and the
// scene to land after; every chapter in its new order), so the ordering rule
// stays the host's.
// ============================================================

/** What `moveScene` takes in place of a chapter's id for the scenes in no chapter. */
export const LOOSE = "loose";

/** A place asked for among the items of a group: before or after one of them. */
interface PlaceAsked {
  before?: string;
  after?: string;
}

/** Where the moved item goes among `others`, the group without it, from 0: the end when no place is asked. */
function indexAmong(others: readonly string[], { before, after }: PlaceAsked): number {
  if (before !== undefined) return others.indexOf(before);
  if (after !== undefined) return others.indexOf(after) + 1;
  return others.length;
}

const ONE_SCENE_PLACE = "Give one place only: `beforeSceneId`, `afterSceneId` or `chapterId`. Nothing was moved.";
const ONE_CHAPTER_PLACE = "Give one place only: `beforeChapterId` or `afterChapterId`. Nothing was moved.";

export interface SceneMoveAsked {
  sceneId: string;
  /** A chapter's handle, or `LOOSE`. */
  chapterId?: string;
  beforeSceneId?: string;
  afterSceneId?: string;
}

/**
 * The move the chat asked for, as the store takes it, or why it cannot be
 * made. One place at most: next to a scene, in that scene's chapter, or the
 * last of a chapter named. With none the scene is the last of its own.
 */
export function sceneMoveOf(book: BookSnapshot, asked: SceneMoveAsked): { sceneId: string; to: SceneMove } | { error: string } {
  const found = sceneByHandle(book, asked.sceneId);
  if ("error" in found) return found;
  const moved = found.scene;
  if (moved.status === "proposed") {
    return {
      error: `Scene ${numberOf(book, moved.id)} is a proposal, not a scene of the book yet: it cannot be moved. The user accepts or discards it in the timeline first.`,
    };
  }
  if ([asked.beforeSceneId, asked.afterSceneId, asked.chapterId].filter((place) => place !== undefined).length > 1) {
    return { error: ONE_SCENE_PLACE };
  }

  const anchorHandle = asked.beforeSceneId ?? asked.afterSceneId;
  const anchor = anchorHandle === undefined ? undefined : sceneByHandle(book, anchorHandle);
  if (anchor && "error" in anchor) return anchor;
  if (anchor?.scene.id === moved.id) return { error: "A scene cannot be placed before or after itself. Nothing was moved." };

  const named = asked.chapterId === undefined || asked.chapterId === LOOSE ? undefined : chapterByHandle(book, asked.chapterId);
  if (named && "error" in named) return named;
  const chapterId =
    asked.chapterId === undefined ? (anchor ? anchor.scene.chapterId : moved.chapterId) : (named?.chapter.id ?? null);

  // The snapshot is in narrative order, so a group's scenes are in theirs.
  const others = book.scenes.filter((s) => s.chapterId === chapterId && s.id !== moved.id).map((s) => s.id);
  const at = indexAmong(others, {
    before: asked.beforeSceneId === undefined ? undefined : anchor?.scene.id,
    after: asked.afterSceneId === undefined ? undefined : anchor?.scene.id,
  });
  return { sceneId: moved.id, to: { chapterId, afterSceneId: others[at - 1] ?? null } };
}

export interface ChapterMoveAsked {
  chapterId: string;
  beforeChapterId?: string;
  afterChapterId?: string;
}

/**
 * The move of a chapter the chat asked for, as the store takes it (every
 * chapter of the book in its new order), or why it cannot be made. With no
 * place asked the chapter is the last of the book.
 */
export function chapterOrderOf(book: Timeline, asked: ChapterMoveAsked): { chapterId: string; ids: string[] } | { error: string } {
  const found = chapterByHandle(book, asked.chapterId);
  if ("error" in found) return found;
  const moved = found.chapter;
  if (asked.beforeChapterId !== undefined && asked.afterChapterId !== undefined) return { error: ONE_CHAPTER_PLACE };

  const anchorHandle = asked.beforeChapterId ?? asked.afterChapterId;
  const anchor = anchorHandle === undefined ? undefined : chapterByHandle(book, anchorHandle);
  if (anchor && "error" in anchor) return anchor;
  if (anchor?.chapter.id === moved.id) return { error: "A chapter cannot be placed before or after itself. Nothing was moved." };

  const others = book.chapters.map((c) => c.id).filter((id) => id !== moved.id);
  const at = indexAmong(others, {
    before: asked.beforeChapterId === undefined ? undefined : anchor?.chapter.id,
    after: asked.afterChapterId === undefined ? undefined : anchor?.chapter.id,
  });
  return { chapterId: moved.id, ids: [...others.slice(0, at), moved.id, ...others.slice(at)] };
}

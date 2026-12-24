import { z } from "zod";
import type { FastifyInstance } from "fastify";
import {
  FRAMEWORKS,
  BOOK_INSTRUCTIONS_FULL,
  BOOK_INSTRUCTIONS_MAX_LENGTH,
  SCENE_CATEGORIES,
} from "@ink/shared";
import { authenticate, authUserId } from "../../plugins/auth.js";
import { Errors } from "../../lib/errors.js";
import { parse } from "../../lib/validate.js";
import * as novel from "./novel.service.js";
import { assertBookOwned } from "../books/books.service.js";
import { turnRunning } from "../agent/agent.service.js";
import { chapterHeadingFields } from "./chapter-headings.js";

const bookParams = z.object({ bookId: z.uuid() });
const characterParams = bookParams.extend({ characterId: z.uuid() });
const noteParams = bookParams.extend({ noteId: z.uuid() });
const sceneParams = bookParams.extend({ sceneId: z.uuid() });
const chapterParams = bookParams.extend({ chapterId: z.uuid() });

/** The version a save started from: the row's `updatedAt` as the client was given it (`Versioned`). */
const version = { baseUpdatedAt: z.string().min(1) };

const novelMetaSchema = z.object({
  plot: z.string(),
  // The limit is kept here, whatever the web's field allows.
  instructions: z.string(),
  framework: z.enum(FRAMEWORKS),
}).partial().extend({
  // null on a book with no planning data yet: there is no row to have a version.
  baseUpdatedAt: version.baseUpdatedAt.nullable(),
});

const characterSchema = z.object({
  name: z.string(),
  description: z.string(),
  role: z.string(),
}).partial();

const noteSchema = z.object({
  title: z.string(),
  content: z.string(),
}).partial();

const sceneSchema = z.object({
  title: z.string(),
  content: z.string(),
  category: z.enum(SCENE_CATEGORIES),
  // Any framework's beat label, or null to clear it. Not checked against the
  // active framework: a stale label is reported by the review, not rejected.
  beat: z.string().min(1).nullable(),
  outline: z.boolean(),
}).partial();

const sceneCreateSchema = sceneSchema.extend({
  // Absent appends the scene; null puts it first. See SceneCreate.
  afterSceneId: z.uuid().nullable().optional(),
});

const sceneSearchQuery = z.object({ q: z.string().trim().min(1).max(200) });

const sceneUpdateSchema = sceneSchema.extend({
  ...version,
  chronologicalOrder: z.int().optional(),
  summary: z.string().nullable().optional(),
});

// Where a scene goes in the narrative order: a chapter (null: the loose
// scenes), after a scene of that group (null: first). See SceneMove.
const sceneMoveSchema = z.object({
  chapterId: z.uuid().nullable(),
  afterSceneId: z.uuid().nullable(),
});

const chapterSchema = z.object({
  kind: chapterHeadingFields.chapterKind.unwrap().unwrap(),
  title: chapterHeadingFields.chapterTitle,
}).partial();

const chapterCreateSchema = chapterSchema.extend({
  // The scene the chapter starts at; absent, the chapter is empty. See ChapterCreate.
  fromSceneId: z.uuid().optional(),
});

const sceneProposeSchema = z.object({
  scenes: z
    .array(
      sceneSchema.extend({
        replaces: z.uuid().nullable().optional(),
        afterSceneId: z.uuid().nullable().optional(),
      }),
    )
    .min(1),
});

const proposalDecisionSchema = z.object({ ids: z.array(z.uuid()).min(1) });

const sceneSplitSchema = z.object({
  // Two is the point of the operation; the cap keeps a runaway model from
  // handing the user forty cards to read.
  scenes: z
    .array(z.object({ title: z.string().min(1), content: z.string().min(1) }))
    .min(2)
    .max(10),
});

const reorderSchema = z.object({ ids: z.array(z.uuid()) });

export function novelRoutes(app: FastifyInstance): void {
  app.addHook("onRequest", authenticate);

  // ---- Novel Meta ----
  app.get("/:bookId/meta", async (request) => {
    const { bookId } = parse(bookParams, request.params);
    return novel.getNovelMeta(authUserId(request), bookId);
  });

  app.patch("/:bookId/meta", async (request) => {
    const { bookId } = parse(bookParams, request.params);
    const data = parse(novelMetaSchema, request.body);
    // Said in words, not as an invalid field: the user reads it, and Ink is told the same.
    if ((data.instructions?.length ?? 0) > BOOK_INSTRUCTIONS_MAX_LENGTH) throw Errors.badRequest(BOOK_INSTRUCTIONS_FULL);
    return novel.upsertNovelMeta(authUserId(request), bookId, data);
  });

  // ---- Characters ----
  app.get("/:bookId/characters", async (request) => {
    const { bookId } = parse(bookParams, request.params);
    return novel.listCharacters(authUserId(request), bookId);
  });

  app.post("/:bookId/characters", async (request) => {
    const { bookId } = parse(bookParams, request.params);
    const data = parse(characterSchema, request.body);
    return novel.createCharacter(authUserId(request), bookId, data);
  });

  app.patch("/:bookId/characters/:characterId", async (request) => {
    const { bookId, characterId } = parse(characterParams, request.params);
    const data = parse(characterSchema.extend(version), request.body);
    return novel.updateCharacter(authUserId(request), bookId, characterId, data);
  });

  app.delete("/:bookId/characters/:characterId", async (request) => {
    const { bookId, characterId } = parse(characterParams, request.params);
    await novel.deleteCharacter(authUserId(request), bookId, characterId);
    return { ok: true };
  });

  app.post("/:bookId/characters/reorder", async (request) => {
    const { bookId } = parse(bookParams, request.params);
    const { ids } = parse(reorderSchema, request.body);
    await novel.reorderCharacters(authUserId(request), bookId, ids);
    return { ok: true };
  });

  // ---- Notes ----
  app.get("/:bookId/notes", async (request) => {
    const { bookId } = parse(bookParams, request.params);
    return novel.listNotes(authUserId(request), bookId);
  });

  app.post("/:bookId/notes", async (request) => {
    const { bookId } = parse(bookParams, request.params);
    const data = parse(noteSchema, request.body);
    return novel.createNote(authUserId(request), bookId, data);
  });

  app.patch("/:bookId/notes/:noteId", async (request) => {
    const { bookId, noteId } = parse(noteParams, request.params);
    const data = parse(noteSchema.extend(version), request.body);
    return novel.updateNote(authUserId(request), bookId, noteId, data);
  });

  app.delete("/:bookId/notes/:noteId", async (request) => {
    const { bookId, noteId } = parse(noteParams, request.params);
    await novel.deleteNote(authUserId(request), bookId, noteId);
    return { ok: true };
  });

  app.post("/:bookId/notes/reorder", async (request) => {
    const { bookId } = parse(bookParams, request.params);
    const { ids } = parse(reorderSchema, request.body);
    await novel.reorderNotes(authUserId(request), bookId, ids);
    return { ok: true };
  });

  // ---- Scenes ----
  app.get("/:bookId/scenes", async (request) => {
    const { bookId } = parse(bookParams, request.params);
    return novel.listScenes(authUserId(request), bookId);
  });

  app.get("/:bookId/scenes/search", async (request) => {
    const { bookId } = parse(bookParams, request.params);
    const { q } = parse(sceneSearchQuery, request.query);
    return novel.searchScenes(authUserId(request), bookId, q);
  });

  app.post("/:bookId/scenes", async (request) => {
    const { bookId } = parse(bookParams, request.params);
    const data = parse(sceneCreateSchema, request.body);
    return novel.createScene(authUserId(request), bookId, data);
  });

  app.patch("/:bookId/scenes/:sceneId", async (request) => {
    const { bookId, sceneId } = parse(sceneParams, request.params);
    const data = parse(sceneUpdateSchema, request.body);
    return novel.updateScene(authUserId(request), bookId, sceneId, data);
  });

  app.delete("/:bookId/scenes/:sceneId", async (request) => {
    const { bookId, sceneId } = parse(sceneParams, request.params);
    return novel.deleteScene(authUserId(request), bookId, sceneId);
  });

  app.post("/:bookId/scenes/:sceneId/split", async (request) => {
    const { bookId, sceneId } = parse(sceneParams, request.params);
    const { scenes } = parse(sceneSplitSchema, request.body);
    return novel.splitScene(authUserId(request), bookId, sceneId, scenes);
  });

  // ---- Proposals: scenes in `proposed` status (docs/product/agent.md) ----
  app.post("/:bookId/scenes/propose", async (request) => {
    const { bookId } = parse(bookParams, request.params);
    const { scenes } = parse(sceneProposeSchema, request.body);
    await assertBookOwned(authUserId(request), bookId);
    return novel.proposeScenes(bookId, scenes);
  });

  app.post("/:bookId/scenes/accept", async (request) => {
    const { bookId } = parse(bookParams, request.params);
    const { ids } = parse(proposalDecisionSchema, request.body);
    // A proposal is empty until its writer is done, and an accept puts it in the
    // place of the user's scene: nothing is accepted while a turn writes in the book.
    if (turnRunning(authUserId(request), bookId)) {
      throw Errors.conflict("Ink is still writing in this book. Accept when it has finished.");
    }
    return novel.acceptProposals(authUserId(request), bookId, ids);
  });

  app.post("/:bookId/scenes/discard", async (request) => {
    const { bookId } = parse(bookParams, request.params);
    const { ids } = parse(proposalDecisionSchema, request.body);
    return novel.discardProposals(authUserId(request), bookId, ids);
  });

  // The chronological order only: the narrative one is changed by a move.
  app.post("/:bookId/scenes/reorder", async (request) => {
    const { bookId } = parse(bookParams, request.params);
    const { ids } = parse(reorderSchema, request.body);
    return novel.reorderScenes(authUserId(request), bookId, ids);
  });

  app.post("/:bookId/scenes/:sceneId/move", async (request) => {
    const { bookId, sceneId } = parse(sceneParams, request.params);
    const to = parse(sceneMoveSchema, request.body);
    return novel.moveScene(authUserId(request), bookId, sceneId, to);
  });

  // ---- Chapters ----
  app.get("/:bookId/chapters", async (request) => {
    const { bookId } = parse(bookParams, request.params);
    return novel.listChapters(authUserId(request), bookId);
  });

  app.post("/:bookId/chapters", async (request) => {
    const { bookId } = parse(bookParams, request.params);
    const data = parse(chapterCreateSchema, request.body);
    return novel.createChapter(authUserId(request), bookId, data);
  });

  app.post("/:bookId/chapters/reorder", async (request) => {
    const { bookId } = parse(bookParams, request.params);
    const { ids } = parse(reorderSchema, request.body);
    return novel.reorderChapters(authUserId(request), bookId, ids);
  });

  app.patch("/:bookId/chapters/:chapterId", async (request) => {
    const { bookId, chapterId } = parse(chapterParams, request.params);
    const data = parse(chapterSchema, request.body);
    return novel.updateChapter(authUserId(request), bookId, chapterId, data);
  });

  app.delete("/:bookId/chapters/:chapterId", async (request) => {
    const { bookId, chapterId } = parse(chapterParams, request.params);
    return novel.deleteChapter(authUserId(request), bookId, chapterId);
  });
}

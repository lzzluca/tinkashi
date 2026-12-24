import { randomUUID } from "node:crypto";
import type { CardDecision, Character, Note, NovelMeta, Scene, SceneSearchHit } from "@ink/shared";
import { isProse } from "@ink/shared";
import { Errors } from "../lib/errors.js";
import { inkSaved, instructionsAfter } from "../lib/ink-saves.js";
import type { BookStore, ChatHistory, CompletedTurn } from "../engine/ports.js";

// ============================================================
// For tests only: one book and its chat held in memory, so that the engine
// runs a whole turn with no database (pitch 26, goal 2). It checks no
// ownership and is not a security boundary: there is one book and no user.
// Never imported outside tests.
//
// The smallest that is true to the port: every scene is loose (no chapter),
// the narrative order is the order of the array and the chronological order
// follows it; a search is a substring, not a ranking.
// ============================================================

export interface MemoryBook {
  store: BookStore;
  chat: ChatHistory;
  /** The scenes as the store holds them now, in narrative order. */
  scenes(): Scene[];
  /** The notes as the store holds them: a test changes one in place, as the user would. */
  notes: Note[];
  /** The characters as the store holds them. */
  characters: Character[];
  /** The book's plot as it is saved now, and the user's own save of it. */
  plot(): string;
  setPlot(text: string): void;
  /** The book's instructions as they are saved now, and the user's own save of them. */
  instructions(): string;
  setInstructions(text: string): void;
  /** The turns saved, oldest first. */
  turns: CompletedTurn[];
  /** What the user did with a card, by its tool call id. */
  decide(toolCallId: string, state: CardDecision): void;
}

/** A book of accepted scenes and of notes, each in the order given, and an empty chat. */
export function memoryBook(seed: Pick<Scene, "title" | "content">[] = [], seedNotes: Pick<Note, "title" | "content">[] = []): MemoryBook {
  const now = new Date(0).toISOString();
  const notes: Note[] = seedNotes.map((n, orderIndex) => ({ id: randomUUID(), bookId: "memory", ...n, orderIndex, createdAt: now, updatedAt: now }));
  const row = (fields: Partial<Scene>): Scene => ({
    id: randomUUID(),
    bookId: "memory",
    title: "",
    content: "",
    summary: null,
    category: "other",
    beat: null,
    // A seeded scene's text says what it is, as a book saved before the flag was.
    outline: !isProse(fields.content ?? ""),
    chapterId: null,
    orderInChapter: 0,
    chronologicalOrder: 0,
    status: "accepted",
    replaces: null,
    createdAt: now,
    updatedAt: now,
    ...fields,
  });
  let scenes: Scene[] = seed.map((s) => row(s));
  // A row read is a copy, placed where it stands: what the engine holds does not change under it.
  const read = (): Scene[] => scenes.map((s, i) => ({ ...s, orderInChapter: i, chronologicalOrder: i }));
  const update = (sceneId: string, proposalOnly: boolean, data: Partial<Scene>): Scene => {
    const at = scenes.findIndex((s) => s.id === sceneId && (!proposalOnly || s.status === "proposed"));
    if (at === -1) throw Errors.notFound("Scene not found");
    scenes[at] = { ...scenes[at]!, ...data };
    return read()[at]!;
  };
  const turns: CompletedTurn[] = [];
  const decisions: Record<string, CardDecision> = {};
  const characters: Character[] = [];
  // Every save has a later version than the one before it.
  let saves = 0;
  const version = () => new Date((saves += 1)).toISOString();
  let meta: NovelMeta = { id: randomUUID(), bookId: "memory", plot: "", instructions: "", framework: "none", createdAt: now, updatedAt: now };
  /** The row of a list by its id, with what a save changes of it; not found when the book does not hold it. */
  const saved = <T extends { id: string; updatedAt: string }>(rows: T[], id: string, what: string, change: (row: T) => Partial<T>): T => {
    const at = rows.findIndex((row) => row.id === id);
    if (at === -1) throw Errors.notFound(`${what} not found`);
    rows[at] = { ...rows[at]!, ...change(rows[at]!), updatedAt: version() };
    return { ...rows[at]! };
  };

  const store: BookStore = {
    snapshot: async () => ({
      plot: meta.plot,
      framework: meta.framework,
      notes: notes.map((n) => ({ ...n })),
      characters: characters.map((c) => ({ ...c })),
      chapters: [],
      scenes: read(),
    }),
    timeline: async () => ({
      chapters: [],
      scenes: read().map(({ content: _content, summary: _summary, ...listed }) => listed),
    }),
    scenes: async () => read(),
    searchScenes: async (query) => {
      const words = query.toLowerCase();
      return scenes
        .filter((s) => `${s.title} ${s.content}`.toLowerCase().includes(words))
        .map((s): SceneSearchHit => ({ sceneId: s.id, title: s.title, status: s.status, snippet: s.content }));
    },
    proposeScenes: async (drafts) => {
      const created: Scene[] = [];
      for (const draft of drafts) {
        const replaced = draft.replaces ? scenes.find((s) => s.id === draft.replaces) : undefined;
        if (draft.replaces && !replaced) throw Errors.notFound("Scene to replace not found");
        if (replaced?.status === "proposed") throw Errors.badRequest("A proposal cannot replace another proposal");

        // After the replaced scene and the proposals already queued behind it; else
        // after `afterSceneId` (null opens the book, undefined appends).
        let at = scenes.length;
        if (replaced) {
          at = scenes.map((s) => s.id === replaced.id || s.replaces === replaced.id).lastIndexOf(true) + 1;
        } else if (draft.afterSceneId === null) {
          at = 0;
        } else if (draft.afterSceneId !== undefined) {
          const after = scenes.findIndex((s) => s.id === draft.afterSceneId);
          if (after === -1) throw Errors.notFound("Scene to insert after not found");
          at = after + 1;
        }

        const proposal = row({
          title: draft.title ?? "",
          content: draft.content ?? "",
          category: draft.category ?? replaced?.category ?? "other",
          beat: draft.beat === undefined ? (replaced?.beat ?? null) : draft.beat,
          outline: draft.outline ?? true,
          status: "proposed",
          replaces: replaced?.id ?? null,
        });
        scenes = [...scenes.slice(0, at), proposal, ...scenes.slice(at)];
        created.push(proposal);
      }
      const placed = read();
      return created.map((c) => placed.find((s) => s.id === c.id)!);
    },
    writeProposal: async (sceneId, text) => update(sceneId, true, text),
    saveSummary: async (sceneId, summary) => update(sceneId, false, { summary }),
    deleteProposal: async (sceneId) => {
      scenes = scenes.filter((s) => s.id !== sceneId || s.status !== "proposed");
    },
    moveScene: async (sceneId, to) => {
      // Every scene is loose here: there is no chapter to move into.
      if (to.chapterId !== null) throw Errors.notFound("Chapter not found");
      const moved = scenes.find((s) => s.id === sceneId);
      if (!moved) throw Errors.notFound("Scene not found");
      const others = scenes.filter((s) => s.id !== sceneId);
      const at = to.afterSceneId === null ? 0 : others.findIndex((s) => s.id === to.afterSceneId) + 1;
      if (to.afterSceneId !== null && at === 0) throw Errors.notFound("Scene to move after not found");
      scenes = [...others.slice(0, at), moved, ...others.slice(at)];
    },
    reorderChapters: async (ids) => {
      // No chapter here: the only order of none is the empty one.
      if (ids.length > 0) throw Errors.badRequest("ids must list every item of the book exactly once");
      return [];
    },
    setFramework: async (framework) => {
      meta = { ...meta, framework, updatedAt: version() };
      return { ...meta };
    },
    addInstruction: async (line) => {
      meta = { ...meta, instructions: instructionsAfter(meta.instructions, line, new Date()), updatedAt: version() };
      return { ...meta };
    },
    addPlotText: async (text) => {
      meta = { ...meta, plot: inkSaved(meta.plot, text, new Date()), updatedAt: version() };
      return { ...meta };
    },
    addCharacterLine: async (characterId, line) =>
      saved(characters, characterId, "Character", (c) => ({ description: inkSaved(c.description, line, new Date()) })),
    addNoteText: async (noteId, text) => saved(notes, noteId, "Note", (n) => ({ content: inkSaved(n.content, text, new Date()) })),
    createCharacter: async (data) => {
      const created: Character = { id: randomUUID(), bookId: "memory", role: "", ...data, orderIndex: characters.length, createdAt: now, updatedAt: version() };
      characters.push(created);
      return { ...created };
    },
    createNote: async (data) => {
      const created: Note = { id: randomUUID(), bookId: "memory", ...data, orderIndex: notes.length, createdAt: now, updatedAt: version() };
      notes.push(created);
      return { ...created };
    },
  };

  const chat: ChatHistory = {
    recentTurns: async (count) => turns.slice(-count).map((t) => ({ messages: t.messages, decisions })),
    save: async (turn) => {
      turns.push(turn);
    },
  };

  return {
    store,
    chat,
    scenes: read,
    notes,
    characters,
    turns,
    decide: (toolCallId, state) => {
      decisions[toolCallId] = state;
    },
    plot: () => meta.plot,
    setPlot: (text) => {
      meta = { ...meta, plot: text, updatedAt: version() };
    },
    instructions: () => meta.instructions,
    setInstructions: (text) => {
      meta = { ...meta, instructions: text, updatedAt: version() };
    },
  };
}

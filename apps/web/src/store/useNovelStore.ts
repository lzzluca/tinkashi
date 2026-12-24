import { create } from "zustand";
import {
  inNarrativeOrder,
  type AgentProposal,
  type BookImportInto,
  type ChapterChange,
  type ChapterCreate,
  type ChapterKind,
  type ChapterRow,
  type ChapterUpdate,
  type Character,
  type CharacterCreate,
  type CharacterUpdate,
  type Framework,
  type ImportResult,
  type Note,
  type NoteInput,
  type NovelMeta,
  type NovelMetaUpdate,
  type ProposalDecision,
  type Scene,
  type SceneCreate,
  type SceneDeleteResult,
  type SceneMove,
  type SceneOrder,
  type ScenePlaced,
  type SceneReorderResult,
  type SceneUpdate,
  type Versioned,
} from "@ink/shared";
import { api } from "../lib/api";
import { unsaved } from "../lib/unsaved";
import { retrying } from "../lib/retry";
import { isOlder } from "../lib/version";
import { latestText, staleRow, useStaleStore, type StaleWhat } from "./useStaleStore";

/** Any part of a book as the server has it now: what a load, an answer or an event of Ink's carries. */
export type ServerSlice = Partial<Pick<NovelState, "meta" | "characters" | "notes" | "chapters" | "scenes">>;

interface NovelState {
  /** Book whose data is loaded; responses for any other book are dropped. */
  bookId: string | null;
  /** Load status of `bookId`: empty lists mean "no items" only when "ready". */
  loadState: "loading" | "ready" | "failed";
  meta: NovelMeta | null;
  characters: Character[];
  notes: Note[];
  /** The book's chapters, in order. The narrative order of the scenes is read off them (`inNarrativeOrder`). */
  chapters: ChapterRow[];
  scenes: Scene[];
  sceneViewMode: SceneOrder;
  expandedSceneId: string | null;
  /** The scene open in the centre panel, or null for the timeline. */
  openSceneId: string | null;
  /**
   * Counts the times the saved text took the place of what the fields showed:
   * a book loaded again in the foreground, a typed text discarded for the
   * latest version. Fields that keep their own copy start again from it.
   */
  revision: number;
  /**
   * The same for the Plot field alone (#591): Ink's plot shows there at once,
   * whatever else in the book holds unsaved text, unless the plot itself does.
   */
  plotRevision: number;

  setSceneViewMode: (mode: SceneOrder) => void;
  setExpandedSceneId: (id: string | null) => void;
  setOpenSceneId: (id: string | null) => void;
  setFramework: (bookId: string, f: Framework) => Promise<void>;

  loadBook: (bookId: string) => Promise<void>;
  /** Loads the open book again without clearing it, unless it holds anything unsaved. */
  refreshBook: (bookId: string) => Promise<void>;
  /**
   * A folder of the user's files into a book (pitch 34), once the saves under
   * way have landed. `ask`: nothing was written, and each conflict needs a
   * choice. `done`: the book was written, and is loaded again when it is the open one.
   */
  importInto: (bookId: string, data: BookImportInto) => Promise<ImportResult>;
  saveMeta: (bookId: string, data: NovelMetaUpdate) => Promise<void>;

  /** Resolves with the created character, so the caller can open it. */
  createCharacter: (bookId: string, data?: CharacterCreate) => Promise<Character>;
  updateCharacter: (bookId: string, characterId: string, data: CharacterUpdate) => Promise<void>;
  deleteCharacter: (bookId: string, characterId: string) => Promise<void>;
  /** Every character's id, in the order the list takes. */
  reorderCharacters: (bookId: string, ids: string[]) => Promise<void>;

  /** Resolves with the created note, so the caller can open it. */
  createNote: (bookId: string, data?: NoteInput) => Promise<Note>;
  updateNote: (bookId: string, noteId: string, data: NoteInput) => Promise<void>;
  deleteNote: (bookId: string, noteId: string) => Promise<void>;
  /** Every note's id, in the order the list takes. */
  reorderNotes: (bookId: string, ids: string[]) => Promise<void>;

  /** Resolves with the created scene, so the caller can open it. */
  createScene: (bookId: string, data?: SceneCreate) => Promise<Scene>;
  updateScene: (bookId: string, sceneId: string, data: SceneUpdate) => Promise<void>;
  deleteScene: (bookId: string, sceneId: string) => Promise<void>;
  /** Replaces a scene with the scenes it becomes; resolves with the children. */
  /** Proposals: scenes in `proposed` status. Both return the book's scenes. */
  acceptProposals: (bookId: string, ids: string[]) => Promise<void>;
  /**
   * The one way in for the book as the server has it: a reload, the answer
   * to an accept or a discard, an event of Ink's (its scenes after a
   * proposal, its chapters after a move). Each list handed over takes the
   * place of the store's, in the server's order and with the server's
   * places, with one exception: a row the store holds in a newer version
   * keeps its text. That is a save of the user's answered after the server
   * read the list, and the list must not put the older text back. A slice of
   * another book than the open one is dropped.
   *
   *
   * A row the user is writing in (text typed and not yet saved, or a save of
   * it on its way) is held back too: the store keeps its version. Ink may
   * have saved into it meanwhile (pitch 32); the user's save then starts from
   * the older version, is refused as stale, and the user chooses between the
   * two texts (the owner's rule, 2026-12-02).
   *
   * When a text the fields show changed (the planning data, a character, a
   * note) and nothing in the book is unsaved, a revision is counted: an open
   * field shows what Ink saved, with no reload. With anything unsaved none is
   * counted, since a revision starts every field again and would wipe it.
   * Scenes and chapters count none: a proposal appearing must not restart an editor.
   */
  serverHas: (bookId: string, slice: ServerSlice) => void;
  /**
   * Applies a change Ink proposed to text that exists, once the user accepted
   * it (pitch 32): `find` becomes `replaceWith` in the text the store holds,
   * and the text is saved as the user's own save is, from its version. A
   * change to the plot waits for the plot being typed to be saved first, and
   * shows in the Plot field whatever else is unsaved (#591).
   * Resolves false, with nothing saved, when the text is no longer there (or
   * its character or note is gone). The fields start again from the new text
   * unless something in the book is unsaved.
   */
  applyChange: (bookId: string, change: Extract<AgentProposal, { kind: "change" }>) => Promise<boolean>;
  /**
   * Saves a plot Ink wrote, once the user accepted it, as the user's own save
   * is, after the plot being typed is saved. The Plot field shows it at once
   * (#586, #591); the other fields start again only if nothing is unsaved.
   */
  applyPlot: (bookId: string, plot: string) => Promise<void>;
  /** The writer's text arriving into a proposal, a piece at a time: it carries no version to compare. */
  appendSceneText: (bookId: string, sceneId: string, text: string) => void;
  discardProposals: (bookId: string, ids: string[]) => Promise<void>;
  /** The chronological order, `ids` being every scene in it. The narrative order is changed by `moveScene`. */
  reorderScenes: (bookId: string, ids: string[]) => Promise<void>;
  /**
   * In the narrative order: the dragged scene takes the place of the card it
   * was dropped on, in that card's chapter.
   */
  moveScene: (bookId: string, sceneId: string, ontoSceneId: string) => Promise<void>;
  /** In the narrative order: the scene becomes the last of a chapter, or of the loose scenes (null). */
  moveSceneToEnd: (bookId: string, sceneId: string, chapterId: string | null) => Promise<void>;

  /** A chapter that begins at this scene, with the scenes after it in its group. */
  startChapterAt: (bookId: string, sceneId: string) => Promise<void>;
  /** An empty chapter, at the end of the book. */
  addChapter: (bookId: string) => Promise<void>;
  renameChapter: (bookId: string, chapterId: string, title: string) => Promise<void>;
  setChapterKind: (bookId: string, chapterId: string, kind: ChapterKind) => Promise<void>;
  /** The chapter goes, its scenes stay: they join the chapter before it. */
  removeChapter: (bookId: string, chapterId: string) => Promise<void>;
  /** The chapter goes before or after another, with its scenes: one write, to the chapters' order. */
  moveChapter: (bookId: string, chapterId: string, besideChapterId: string, side: Side) => Promise<void>;
}

/** The scenes, each where an answer says it is now. */
function withPlaces(scenes: Scene[], placed: ScenePlaced[]): Scene[] {
  const changed = new Map(placed.map(({ id, ...place }) => [id, place]));
  return scenes.map((sc) => ({ ...sc, ...changed.get(sc.id) }));
}

/**
 * The move that makes a scene the last of a chapter, or of the loose scenes
 * (null), given the book in narrative order. Null when there is nothing to
 * move: the scene is not in the book, or is the last of that group already.
 */
export function moveToEnd(ordered: readonly Scene[], sceneId: string, chapterId: string | null): SceneMove | null {
  const last = ordered.filter((sc) => sc.chapterId === chapterId).at(-1);
  if (last?.id === sceneId || !ordered.some((sc) => sc.id === sceneId)) return null;
  return { chapterId, afterSceneId: last?.id ?? null };
}

/** Where a chapter goes, said against another one. */
export type Side = "before" | "after";

/** The side of a box a pointer at `y` says: before it in the upper half, after it in the lower. */
export const pointerSide = (box: { top: number; height: number }, y: number): Side =>
  y < box.top + box.height / 2 ? "before" : "after";

/**
 * The chapters' ids with one chapter before or after another. Null when there
 * is nothing to move: one of the two is no chapter of the book, they are the
 * same, or the chapter is there already.
 */
export function chapterOrder(
  chapters: readonly ChapterRow[],
  chapterId: string,
  besideChapterId: string,
  side: Side,
): string[] | null {
  const ids = chapters.map((ch) => ch.id);
  const rest = ids.filter((id) => id !== chapterId);
  const beside = rest.indexOf(besideChapterId);
  if (rest.length === ids.length || beside === -1) return null;
  const to = side === "before" ? beside : beside + 1;
  return ids[to] === chapterId ? null : [...rest.slice(0, to), chapterId, ...rest.slice(to)];
}

/**
 * A list as the server has it, over the one the store holds: the server's
 * rows in the server's order. A row the store holds in a newer version stays
 * as the store has it, in the place the server gives it (`place`).
 */
function serverRows<T extends { id: string; updatedAt: string }>(
  held: readonly T[],
  arrived: readonly T[],
  place: (row: T) => Partial<T>,
  written: (id: string) => boolean,
): T[] {
  const mine = new Map(held.map((row) => [row.id, row]));
  return arrived.map((row) => {
    const kept = mine.get(row.id);
    return kept && (written(kept.id) || isOlder(row.updatedAt, kept.updatedAt)) ? { ...kept, ...place(row) } : row;
  });
}
const scenePlace = ({ chapterId, orderInChapter, chronologicalOrder }: Scene): Partial<Scene> => ({ chapterId, orderInChapter, chronologicalOrder });
const listPlace = <T extends { orderIndex: number }>({ orderIndex }: T): Partial<T> => ({ orderIndex }) as Partial<T>;

const turns = new Map<string, Promise<unknown>>();
/** Saves started and not answered yet, and how many were ever started. */
const saves = { open: 0, started: 0 };
/** The same, by the row's key: how many saves of it are on their way. */
const saving = new Map<string, number>();
/** A row the user is writing in: text typed and not yet saved (`lib/unsaved`), or a save of it on its way. */
const written = (what: "scene" | "character" | "note") => (id: string): boolean => unsaved.holds(id) || saving.has(`${what}:${id}`);
/** The same for the book's planning data, whose fields are the plot and the book's instructions. */
/** The plot has text typed and not yet saved, or a save of the planning data is on its way. */
const plotWritten = (bookId: string): boolean => unsaved.has(`plot:${bookId}`) || saving.has(`meta:${bookId}`);
const metaWritten = (bookId: string): boolean => unsaved.holds(bookId) || unsaved.has("book-instructions") || saving.has(`meta:${bookId}`);

/**
 * One save of a row at a time: each starts from the version the one before
 * it was answered with, so two saves close together (the text's autosave and
 * a change of category) never refuse each other.
 */
function inTurn<T>(key: string, run: () => Promise<T>): Promise<T> {
  saves.open += 1;
  saves.started += 1;
  saving.set(key, (saving.get(key) ?? 0) + 1);
  const next = (turns.get(key) ?? Promise.resolve()).then(run, run).finally(() => {
    saves.open -= 1;
    const left = (saving.get(key) ?? 1) - 1;
    if (left > 0) saving.set(key, left);
    else saving.delete(key);
  });
  turns.set(key, next.catch(() => undefined));
  return next;
}

/**
 * A save over the version the store holds (`Versioned`). When the server
 * refuses it for starting from an older one, nothing is thrown and nothing
 * the user typed is touched: the choice between the two texts is raised
 * (`useStaleStore`), and either answer of it ends here too.
 */
function saveOver<T extends { updatedAt: string }, D extends object>(o: {
  key: string;
  what: StaleWhat;
  data: D;
  /** The version in the store when the save takes its turn. */
  base: () => string | null | undefined;
  send: (data: Versioned<D, string | null | undefined>) => Promise<T>;
  /** Puts an answered row in the store. */
  put: (row: T) => void;
  /** Counts a revision: the fields showing this row start again from the store. */
  revise: () => void;
  /** The field shown as the latest version when the save changed no text. */
  fallback: string;
}): Promise<void> {
  const attempt = async (data: D, base: string | null | undefined): Promise<void> => {
    try {
      // A failure of a moment (the network, the API restarting) is tried again with the same data.
      o.put(await retrying(() => o.send({ ...data, baseUpdatedAt: base })));
    } catch (err) {
      const current = staleRow<T>(err);
      if (!current) throw err;
      useStaleStore.getState().raise({
        key: o.key,
        what: o.what,
        data: data as Record<string, unknown>,
        latest: latestText(current, data, o.fallback),
        keep: (all) => inTurn(o.key, () => attempt(all as D, current.updatedAt)),
        discard: () => {
          o.put(current);
          o.revise();
        },
      });
    }
  };
  return inTurn(o.key, () => attempt(o.data, o.base()));
}

const loadAll = async (bookId: string) => {
  const [meta, characters, notes, chapters, scenes] = await Promise.all([
    api.get<NovelMeta | null>(`/novel/${bookId}/meta`),
    api.get<Character[]>(`/novel/${bookId}/characters`),
    api.get<Note[]>(`/novel/${bookId}/notes`),
    api.get<ChapterRow[]>(`/novel/${bookId}/chapters`),
    api.get<Scene[]>(`/novel/${bookId}/scenes`),
  ]);
  return { meta, characters, notes, chapters, scenes };
};

export const useNovelStore = create<NovelState>((set, get) => {
  const revise = () => set((s) => ({ revision: s.revision + 1 }));
  /** Every field starts again when nothing in the book is unsaved; otherwise the Plot field alone, if the plot is not being written. */
  const showPlot = (bookId: string) => {
    if (!unsaved.any() && saves.open === 0) revise();
    else if (!plotWritten(bookId)) set((s) => ({ plotRevision: s.plotRevision + 1 }));
  };
  /** Waits for the plot the user is typing to be saved, so that Ink's text, saved after it, is the one kept. */
  const plotSaved = async (bookId: string) => {
    for (let waited = 0; plotWritten(bookId) && waited < 10_000; waited += 100) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  };
  /** The texts a field shows by itself, outside the timeline. */
  const texts = () => {
    const { meta, characters, notes } = get();
    return JSON.stringify({ meta, characters, notes });
  };
  /** Puts a slice of the open book in the store, by the rule of `serverHas`. Says whether a text a field shows changed. */
  const take = (bookId: string, slice: ServerSlice): boolean => {
    if (get().bookId !== bookId) return false;
    const before = texts();
    set((st) => ({
      ...(slice.scenes && { scenes: serverRows(st.scenes, slice.scenes, scenePlace, written("scene")) }),
      ...(slice.characters && { characters: serverRows(st.characters, slice.characters, listPlace, written("character")) }),
      ...(slice.notes && { notes: serverRows(st.notes, slice.notes, listPlace, written("note")) }),
      ...(slice.chapters && { chapters: slice.chapters }),
      ...(slice.meta !== undefined && {
        meta: st.meta && slice.meta && (metaWritten(bookId) || isOlder(slice.meta.updatedAt, st.meta.updatedAt)) ? st.meta : slice.meta,
      }),
    }));
    return texts() !== before;
  };
  /** Characters or notes in the order of `ids`, once the server has it. Refused (400) because the list changed meanwhile: the book is loaded again. */
  const reorderList = async (bookId: string, list: "characters" | "notes", ids: string[]): Promise<void> => {
    try {
      await api.post(`/novel/${bookId}/${list}/reorder`, { ids });
    } catch (err) {
      if ((err as { status?: unknown } | null)?.status !== 400) throw err;
      return get().refreshBook(bookId);
    }
    if (get().bookId !== bookId) return;
    const place = new Map(ids.map((id, i) => [id, i]));
    const ordered = <T extends { id: string; orderIndex: number }>(rows: T[]): T[] =>
      rows.map((row) => ({ ...row, orderIndex: place.get(row.id) ?? row.orderIndex })).sort((a, b) => a.orderIndex - b.orderIndex);
    set((st) => (list === "notes" ? { notes: ordered(st.notes) } : { characters: ordered(st.characters) }));
  };
  /** Characters and notes are one list twice: a row made, saved and deleted the same way, and shown only in the book it is of. */
  const rowList = <R extends { id: string; updatedAt: string }, D extends object>(o: {
    list: "characters" | "notes";
    what: "character" | "note";
    fallback: string;
    read: (s: NovelState) => R[];
    write: (rows: R[]) => Partial<NovelState>;
  }) => {
    const put = (bookId: string, change: (rows: R[]) => R[]) => {
      if (get().bookId === bookId) set((s) => o.write(change(o.read(s))));
    };
    return {
      async create(bookId: string, data?: D): Promise<R> {
        const row = await api.post<R>(`/novel/${bookId}/${o.list}`, data ?? {});
        put(bookId, (rows) => [...rows, row]);
        return row;
      },
      update: (bookId: string, id: string, data: D): Promise<void> =>
        saveOver<R, D>({
          key: `${o.what}:${id}`,
          what: o.what,
          data,
          base: () => o.read(get()).find((row) => row.id === id)?.updatedAt,
          send: (body) => api.patch<R>(`/novel/${bookId}/${o.list}/${id}`, body),
          put: (saved) => put(bookId, (rows) => rows.map((row) => (row.id === id ? saved : row))),
          revise,
          fallback: o.fallback,
        }),
      async remove(bookId: string, id: string): Promise<void> {
        // After a save of the row still on its way, never before it.
        await inTurn(`${o.what}:${id}`, () => api.del(`/novel/${bookId}/${o.list}/${id}`));
        put(bookId, (rows) => rows.filter((row) => row.id !== id));
      },
    };
  };
  const characterRows = rowList<Character, CharacterUpdate>({
    list: "characters",
    what: "character",
    fallback: "name",
    read: (s) => s.characters,
    write: (characters) => ({ characters }),
  });
  const noteRows = rowList<Note, NoteInput>({
    list: "notes",
    what: "note",
    fallback: "title",
    read: (s) => s.notes,
    write: (notes) => ({ notes }),
  });
  /** What adding or deleting a chapter answers: the chapters, and the scenes that changed place. */
  const applyChapters = (bookId: string, change: ChapterChange) => {
    if (get().bookId !== bookId) return;
    set((st) => ({ chapters: change.chapters, scenes: withPlaces(st.scenes, change.scenes) }));
  };
  const putChapter = (bookId: string, row: ChapterRow) => {
    if (get().bookId !== bookId) return;
    set((st) => ({ chapters: st.chapters.map((ch) => (ch.id === row.id ? row : ch)) }));
  };
  /** No guess shown first: the store takes the server's answer, the scenes of both chapters. */
  const sendMove = async (bookId: string, sceneId: string, move: SceneMove): Promise<void> => {
    let placed: ScenePlaced[];
    try {
      placed = await api.post<ScenePlaced[]>(`/novel/${bookId}/scenes/${sceneId}/move`, move);
    } catch (err) {
      // Refused because the book changed meanwhile (the scene, the scene it
      // lands after or the chapter gone: 404; that scene now in another
      // chapter: 400): no error, the drag is lost and the book is loaded again.
      const status = (err as { status?: unknown } | null)?.status;
      if (status !== 400 && status !== 404) throw err;
      return get().refreshBook(bookId);
    }
    if (get().bookId === bookId) set((st) => ({ scenes: withPlaces(st.scenes, placed) }));
  };
  /** The book's planning data: the plot, the framework and the book's instructions share one row. */
  const saveMetaOver = (bookId: string, data: NovelMetaUpdate) =>
    saveOver<NovelMeta, NovelMetaUpdate>({
      key: `meta:${bookId}`,
      what: "instructions" in data ? "instructions" : "plot",
      data,
      base: () => get().meta?.updatedAt ?? null,
      send: (body) => api.patch<NovelMeta>(`/novel/${bookId}/meta`, body),
      // A debounced save can resolve after a book switch: don't show it there.
      put: (meta) => {
        if (get().bookId === bookId) set({ meta });
      },
      revise,
      fallback: "plot",
    });

  return {
  bookId: null,
  loadState: "loading",
  meta: null,
  characters: [],
  notes: [],
  chapters: [],
  scenes: [],
  sceneViewMode: "narrative",
  expandedSceneId: null,
  openSceneId: null,
  revision: 0,
  plotRevision: 0,

  setSceneViewMode: (mode) => set({ sceneViewMode: mode }),
  setExpandedSceneId: (id) => set({ expandedSceneId: id }),
  setOpenSceneId: (id) => set({ openSceneId: id }),

  setFramework: (bookId, f) => saveMetaOver(bookId, { framework: f }),

  async loadBook(bookId) {
    // Clear the previous book right away so its data is never shown (or
    // edited) as if it belonged to the new one.
    set({
      bookId,
      loadState: "loading",
      meta: null,
      characters: [],
      notes: [],
      chapters: [],
      scenes: [],
      expandedSceneId: null,
    });
    try {
      const loaded = await loadAll(bookId);
      if (get().bookId === bookId) set({ loadState: "ready", ...loaded });
    } catch (err) {
      if (get().bookId === bookId) set({ loadState: "failed" });
      throw err;
    }
  },

  async refreshBook(bookId) {
    // Nothing is loaded over a text not saved yet, a save on its way, or a choice still to make.
    const held = () =>
      get().bookId !== bookId || unsaved.any() || saves.open > 0 || useStaleStore.getState().conflict !== null;
    if (held() || get().loadState !== "ready") return;
    const started = saves.started;
    const loaded = await loadAll(bookId);
    // A save answered meanwhile is newer than what was read.
    if (held() || saves.started !== started) return;
    const shown = () => {
      const { meta, characters, notes, chapters, scenes } = get();
      return JSON.stringify({ meta, characters, notes, chapters, scenes });
    };
    const before = shown();
    take(bookId, loaded);
    // The saved text took the place of what the fields showed: they start again from it.
    if (shown() !== before) revise();
  },

  async importInto(bookId, data) {
    // The server compares the folder with the book as it is stored: a text typed a moment ago must be there first.
    for (let waited = 0; unsaved.any() || saves.open > 0; waited += 100) {
      if (waited >= 10_000) throw new Error("Your last changes are not saved yet. Try the import again in a moment.");
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    const result = await api.post<ImportResult>(`/books/${bookId}/import`, data);
    if (result.status === "done" && get().bookId === bookId) {
      const loaded = await loadAll(bookId);
      if (get().bookId === bookId) {
        set({ loadState: "ready", ...loaded });
        revise();
      }
    }
    return result;
  },

  saveMeta: saveMetaOver,

  createCharacter: characterRows.create,
  updateCharacter: characterRows.update,
  deleteCharacter: characterRows.remove,
  reorderCharacters: (bookId, ids) => reorderList(bookId, "characters", ids),

  createNote: noteRows.create,
  updateNote: noteRows.update,
  deleteNote: noteRows.remove,
  reorderNotes: (bookId, ids) => reorderList(bookId, "notes", ids),

  async createScene(bookId, data) {
    const created = await api.post<Scene>(`/novel/${bookId}/scenes`, data ?? {});
    // Mirror the server: a scene inserted in the middle pushes the ones at or
    // after its place in its chapter one place down. An appended scene shifts nothing.
    if (get().bookId === bookId) {
      set((st) => ({
        scenes: [
          ...st.scenes.map((sc) =>
            sc.chapterId === created.chapterId && sc.orderInChapter >= created.orderInChapter
              ? { ...sc, orderInChapter: sc.orderInChapter + 1 }
              : sc,
          ),
          created,
        ],
      }));
    }
    return created;
  },

  updateScene: (bookId, sceneId, data) =>
    saveOver<Scene, SceneUpdate>({
      key: `scene:${sceneId}`,
      what: "scene",
      data,
      base: () => get().scenes.find((sc) => sc.id === sceneId)?.updatedAt,
      send: (body) => api.patch<Scene>(`/novel/${bookId}/scenes/${sceneId}`, body),
      put: (s) => set((st) => ({ scenes: st.scenes.map((sc) => (sc.id === sceneId ? s : sc)) })),
      revise,
      fallback: "content",
    }),

  async deleteScene(bookId, sceneId) {
    const { removed } = await api.del<SceneDeleteResult>(`/novel/${bookId}/scenes/${sceneId}`);
    if (get().bookId !== bookId) return;
    // Mirror the server: what it removed goes (the proposals replacing the
    // scene with it), the scenes left close up, each in its chapter and in
    // the chronological order. The chapter stays.
    const gone = new Set(removed);
    set((st) => {
      const left = inNarrativeOrder(st.chapters, st.scenes.filter((sc) => !gone.has(sc.id)));
      const chronological = new Map(
        [...left].sort((a, b) => a.chronologicalOrder - b.chronologicalOrder).map((sc, i) => [sc.id, i]),
      );
      const next = new Map<string | null, number>();
      return {
        scenes: left.map((sc) => {
          const orderInChapter = next.get(sc.chapterId) ?? 0;
          next.set(sc.chapterId, orderInChapter + 1);
          return { ...sc, orderInChapter, chronologicalOrder: chronological.get(sc.id)! };
        }),
      };
    });
  },

  serverHas(bookId, slice) {
    const plot = get().meta?.plot;
    if (!take(bookId, slice)) return;
    if (!unsaved.any() && saves.open === 0) revise();
    else if (get().meta?.plot !== plot) showPlot(bookId);
  },

  async applyChange(bookId, { where, id, find, replaceWith }) {
    if (where === "plot") await plotSaved(bookId);
    const { meta, characters, notes } = get();
    const text =
      where === "instructions"
        ? meta?.instructions
        : where === "plot"
          ? meta?.plot
          : where === "character"
          ? characters.find((c) => c.id === id)?.description
          : notes.find((n) => n.id === id)?.content;
    if (get().bookId !== bookId || text === undefined || !text.includes(find)) return false;
    const changed = text.replace(find, () => replaceWith);
    if (where === "instructions") await get().saveMeta(bookId, { instructions: changed });
    else if (where === "plot") await get().saveMeta(bookId, { plot: changed });
    else if (where === "character") await get().updateCharacter(bookId, id!, { description: changed });
    else await get().updateNote(bookId, id!, { content: changed });
    if (where === "plot") showPlot(bookId);
    else if (!unsaved.any() && saves.open === 0) revise();
    return true;
  },

  async applyPlot(bookId, plot) {
    await plotSaved(bookId);
    await get().saveMeta(bookId, { plot });
    showPlot(bookId);
  },

  appendSceneText(bookId, sceneId, text) {
    if (get().bookId !== bookId) return;
    set((st) => ({
      scenes: st.scenes.map((sc) => (sc.id === sceneId ? { ...sc, content: sc.content + text } : sc)),
    }));
  },

  async acceptProposals(bookId, ids) {
    get().serverHas(bookId, { scenes: await api.post<Scene[]>(`/novel/${bookId}/scenes/accept`, { ids } satisfies ProposalDecision) });
  },

  async discardProposals(bookId, ids) {
    get().serverHas(bookId, { scenes: await api.post<Scene[]>(`/novel/${bookId}/scenes/discard`, { ids } satisfies ProposalDecision) });
  },

  async reorderScenes(bookId, ids) {
    let result: SceneReorderResult;
    try {
      result = await api.post<SceneReorderResult>(`/novel/${bookId}/scenes/reorder`, { ids });
    } catch (err) {
      // Refused (400) because the book gained or lost a scene meanwhile: no
      // error, the drag is lost and the book is loaded again.
      if ((err as { status?: unknown } | null)?.status !== 400) throw err;
      return get().refreshBook(bookId);
    }
    if (get().bookId !== bookId) return;
    // Each scene's position is its index in the answer's ids.
    const position = new Map(result.ids.map((id, i) => [id, i]));
    set((st) => ({
      scenes: st.scenes.map((sc) => ({ ...sc, chronologicalOrder: position.get(sc.id) ?? sc.chronologicalOrder })),
    }));
  },

  async moveScene(bookId, sceneId, ontoSceneId) {
    const ordered = inNarrativeOrder(get().chapters, get().scenes);
    const from = ordered.findIndex((sc) => sc.id === sceneId);
    const to = ordered.findIndex((sc) => sc.id === ontoSceneId);
    const onto = ordered[to];
    if (from === -1 || !onto || from === to) return;
    // Dragged down the book it lands after the card, dragged up before it:
    // either way in the card's chapter, after the scene that then precedes it.
    const group = ordered.filter((sc) => sc.chapterId === onto.chapterId && sc.id !== sceneId);
    const at = group.indexOf(onto) + (from < to ? 1 : 0);
    const move: SceneMove = { chapterId: onto.chapterId, afterSceneId: group[at - 1]?.id ?? null };
    return sendMove(bookId, sceneId, move);
  },

  async moveSceneToEnd(bookId, sceneId, chapterId) {
    const move = moveToEnd(inNarrativeOrder(get().chapters, get().scenes), sceneId, chapterId);
    if (!move) return;
    return sendMove(bookId, sceneId, move);
  },

  async startChapterAt(bookId, sceneId) {
    const body: ChapterCreate = { fromSceneId: sceneId };
    applyChapters(bookId, await api.post<ChapterChange>(`/novel/${bookId}/chapters`, body));
  },
  async addChapter(bookId) {
    const body: ChapterCreate = {};
    applyChapters(bookId, await api.post<ChapterChange>(`/novel/${bookId}/chapters`, body));
  },
  async renameChapter(bookId, chapterId, title) {
    const body: ChapterUpdate = { title };
    putChapter(bookId, await api.patch<ChapterRow>(`/novel/${bookId}/chapters/${chapterId}`, body));
  },
  async setChapterKind(bookId, chapterId, kind) {
    const body: ChapterUpdate = { kind };
    putChapter(bookId, await api.patch<ChapterRow>(`/novel/${bookId}/chapters/${chapterId}`, body));
  },
  async removeChapter(bookId, chapterId) {
    applyChapters(bookId, await api.del<ChapterChange>(`/novel/${bookId}/chapters/${chapterId}`));
  },
  async moveChapter(bookId, chapterId, besideChapterId, side) {
    const ids = chapterOrder(get().chapters, chapterId, besideChapterId, side);
    if (!ids) return;
    get().serverHas(bookId, { chapters: await api.post<ChapterRow[]>(`/novel/${bookId}/chapters/reorder`, { ids }) });
  },
};
});

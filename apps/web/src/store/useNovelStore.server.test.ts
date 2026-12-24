// What the server says of the book, taken by the store through one entry (GitHub issue #303, 20-code-review/60, item 1).
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Scene } from "@ink/shared";
import { BOOK_ID, meta, scene } from "../test/scenes";

vi.mock("../lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), del: vi.fn() },
  streamNDJSON: vi.fn(),
}));
const { api } = await import("../lib/api");
const { useNovelStore } = await import("./useNovelStore");
const { unsaved } = await import("../lib/unsaved");

const T1 = "2026-12-02 10:00:00.5+00";
const T2 = "2026-12-02 10:00:01.25+00";
const read = (id: string) => useNovelStore.getState().scenes.find((s) => s.id === id);

beforeEach(() => {
  for (const method of [api.get, api.post, api.patch, api.del]) vi.mocked(method).mockReset();
  useNovelStore.setState({
    bookId: BOOK_ID,
    loadState: "ready",
    revision: 0,
    meta: meta(),
    characters: [],
    notes: [],
    chapters: [],
    scenes: [scene("x", 0, { content: "old", updatedAt: T1 }), scene("y", 1, { updatedAt: T1 })],
  });
});

describe("the agent's scenes and a save of the user's that cross", () => {
  it("an event read before the save and delivered after it does not put the older text back", async () => {
    // The server read the scenes for its event, then answered the user's save of one of them.
    const event: Scene[] = [
      scene("x", 0, { content: "old", updatedAt: T1 }),
      scene("p", 1, { status: "proposed", title: "Ink's", updatedAt: T1 }),
      scene("y", 2, { updatedAt: T1 }),
    ];
    vi.mocked(api.patch).mockResolvedValue(scene("x", 0, { content: "mine", updatedAt: T2 }));
    await useNovelStore.getState().updateScene(BOOK_ID, "x", { content: "mine" });
    expect(read("x")).toMatchObject({ content: "mine", updatedAt: T2 });

    useNovelStore.getState().serverHas(BOOK_ID, { scenes: event });

    // The user's text and its version stay: the next save starts from T2, and is not refused.
    expect(read("x")).toMatchObject({ content: "mine", updatedAt: T2 });
    // The rest of the event is taken: the proposal is there, and every scene is where the event puts it.
    expect(useNovelStore.getState().scenes.map((s) => [s.id, s.orderInChapter])).toEqual([["x", 0], ["p", 1], ["y", 2]]);
  });

  it("an event read after the save is the book: the newer row replaces the store's", () => {
    useNovelStore.getState().serverHas(BOOK_ID, { scenes: [scene("x", 0, { content: "newer", updatedAt: T2 })] });
    expect(useNovelStore.getState().scenes).toEqual([scene("x", 0, { content: "newer", updatedAt: T2 })]);
  });
});

describe("what the server has, for another book or of another kind", () => {
  it("is dropped when it is of a book that is not the open one", () => {
    const before = useNovelStore.getState().scenes;
    useNovelStore.getState().serverHas("another-book", { scenes: [], chapters: [], notes: [], characters: [], meta: null });
    expect(useNovelStore.getState().scenes).toBe(before);
  });

  it("takes each list it is handed and leaves the others", () => {
    const note = { id: "n", bookId: BOOK_ID, title: "Voice", content: "Dry.", orderIndex: 0, createdAt: T1, updatedAt: T1 };
    useNovelStore.getState().serverHas(BOOK_ID, { notes: [note] });
    expect(useNovelStore.getState().notes).toEqual([note]);
    expect(useNovelStore.getState().scenes).toHaveLength(2);
  });

  it("keeps a note, a character and the plot the store holds in a newer version, each in the place the server gives it", () => {
    const row = { bookId: BOOK_ID, createdAt: T1 };
    const mine = { id: "n", title: "Voice", content: "mine", orderIndex: 0, updatedAt: T2, ...row };
    const anna = { id: "c", name: "Anna", role: "", description: "mine", orderIndex: 0, updatedAt: T2, ...row };
    useNovelStore.setState({ notes: [mine], characters: [anna], meta: meta({ plot: "mine", updatedAt: T2 }) });

    useNovelStore.getState().serverHas(BOOK_ID, {
      notes: [{ ...mine, content: "old", orderIndex: 3, updatedAt: T1 }],
      characters: [{ ...anna, description: "old", orderIndex: 2, updatedAt: T1 }],
      meta: meta({ plot: "old", updatedAt: T1 }),
    });

    expect(useNovelStore.getState().notes).toEqual([{ ...mine, orderIndex: 3 }]);
    expect(useNovelStore.getState().characters).toEqual([{ ...anna, orderIndex: 2 }]);
    expect(useNovelStore.getState().meta?.plot).toBe("mine");
  });
});

// Pitch 32 (`32-ink-memory/03`, issue #308): Ink saves into the instructions, a character or a note while the user may be writing there.
// The owner's rule of 2026-12-02: a row with unsaved text is held back; the user's save is then refused as stale, and they choose.
describe("what the server has for a row the user is writing in", () => {
  const row = { bookId: BOOK_ID, createdAt: T1 };
  const voice = { id: "n", title: "Voice", content: "Dry.", orderIndex: 0, updatedAt: T1, ...row };
  const other = { id: "o", title: "Trieste", content: "", orderIndex: 1, updatedAt: T1, ...row };
  const inks = { ...voice, content: "Dry.\n\nShort sentences.", updatedAt: T2 };
  const notes = () => useNovelStore.getState().notes;
  beforeEach(() => {
    useNovelStore.setState({ notes: [voice, other] });
    for (const key of ["note:n", "plot:" + BOOK_ID, "book-instructions"]) unsaved.clear(key);
  });

  it("keeps the store's version of a row with text typed and not yet saved, takes the rest, and starts no field again", () => {
    unsaved.mark("note:n");
    useNovelStore.getState().serverHas(BOOK_ID, { notes: [inks, { ...other, content: "The harbour.", updatedAt: T2 }] });
    expect(notes()).toEqual([voice, { ...other, content: "The harbour.", updatedAt: T2 }]);
    expect(useNovelStore.getState().revision).toBe(0);
  });

  it("keeps the store's version of a row whose save is on its way, until it is answered", async () => {
    let answer!: (saved: typeof voice) => void;
    vi.mocked(api.patch).mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const saving = useNovelStore.getState().updateNote(BOOK_ID, "n", { content: "Mine." });
    await Promise.resolve();
    useNovelStore.getState().serverHas(BOOK_ID, { notes: [inks, other] });
    expect(notes()[0]).toEqual(voice);

    answer({ ...voice, content: "Mine.", updatedAt: T2 });
    await saving;
    useNovelStore.getState().serverHas(BOOK_ID, { notes: [{ ...inks, updatedAt: "2026-12-02 10:00:02+00" }, other] });
    expect(notes()[0]!.content).toBe("Dry.\n\nShort sentences.");
  });

  it("keeps the book's planning data while the plot or the instructions hold unsaved text", () => {
    const mine = meta({ instructions: "Mine.", updatedAt: T1 });
    for (const key of ["plot:" + BOOK_ID, "book-instructions"]) {
      useNovelStore.setState({ meta: mine });
      unsaved.mark(key);
      useNovelStore.getState().serverHas(BOOK_ID, { meta: meta({ instructions: "Ink's.", updatedAt: T2 }) });
      expect(useNovelStore.getState().meta, key).toBe(mine);
      unsaved.clear(key);
    }
  });

  // Issue #591: a line Ink saved into the plot shows in the Plot field while a note is half written, and not while the plot is.
  it("shows what Ink saved into the plot in the Plot field alone while another field holds unsaved text", () => {
    useNovelStore.setState({ meta: meta({ plot: "Anna leaves.", updatedAt: T1 }), plotRevision: 0 });
    unsaved.mark("note:n");
    useNovelStore.getState().serverHas(BOOK_ID, { meta: meta({ plot: "Anna leaves.\n\nDesire: to leave.", updatedAt: T2 }) });
    expect(useNovelStore.getState()).toMatchObject({ revision: 0, plotRevision: 1 });

    unsaved.mark("plot:" + BOOK_ID);
    useNovelStore.getState().serverHas(BOOK_ID, { meta: meta({ plot: "Anna stays.", updatedAt: "2026-12-02 10:00:02+00" }) });
    expect(useNovelStore.getState()).toMatchObject({ revision: 0, plotRevision: 1 });
    expect(useNovelStore.getState().meta?.plot).toBe("Anna leaves.\n\nDesire: to leave.");
  });

  it("starts the fields again when a text they show changed and nothing is unsaved: an open note shows what Ink added", () => {
    useNovelStore.getState().serverHas(BOOK_ID, { notes: [inks, other] });
    expect(notes()[0]).toEqual(inks);
    expect(useNovelStore.getState().revision).toBe(1);

    // The same again changes nothing, and neither do the scenes and the chapters of a turn: no field starts again for them.
    useNovelStore.getState().serverHas(BOOK_ID, { notes: [inks, other] });
    useNovelStore.getState().serverHas(BOOK_ID, { scenes: [scene("x", 0, { content: "newer", updatedAt: T2 })], chapters: [] });
    expect(useNovelStore.getState().revision).toBe(1);
  });
});

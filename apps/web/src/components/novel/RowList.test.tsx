// @vitest-environment jsdom
// The list behind Notes and Characters (`RowList`), through the two sections: every case runs for both.
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Character, Note } from "@ink/shared";
import { expectNamed } from "../../test/names";

vi.mock("../../lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), del: vi.fn() },
  streamNDJSON: vi.fn(),
}));
const { api } = await import("../../lib/api");
const { useNovelStore } = await import("../../store/useNovelStore");
const { useUIStore } = await import("../../store/useUIStore");
const NotesSection = (await import("./NotesSection")).default;
const CharactersSection = (await import("./CharactersSection")).default;
const { bookTakes } = await import("../agentEvents");

const BOOK = "6237b686-cf6b-4fe1-b5f5-290175e17835";
const stamps = { bookId: BOOK, orderIndex: 0, createdAt: "2026-11-13", updatedAt: "2026-11-13" };
const note = (id: string, title: string, content: string): Note => ({ id, title, content, ...stamps });
const character = (id: string, name: string, description: string, role = ""): Character => ({ id, name, role, description, ...stamps });

/** What differs between the two lists, for a test: the section, the words, and the fields a row has. */
const KINDS = [
  {
    noun: "note",
    nouns: "notes",
    Section: NotesSection,
    put: (rows: [string, string, string][]) => useNovelStore.setState({ notes: rows.map((r) => note(...r)) }),
    row: (id: string, name: string, text: string): Note | Character => note(id, name, text),
    nameField: "Title",
    textField: "Note",
    oldField: "Note title",
    sent: (name: string, text: string) => ({ title: name, content: text }),
  },
  {
    noun: "character",
    nouns: "characters",
    Section: CharactersSection,
    put: (rows: [string, string, string][]) => useNovelStore.setState({ characters: rows.map((r) => character(...r)) }),
    row: (id: string, name: string, text: string): Note | Character => character(id, name, text),
    nameField: "Name",
    textField: "Description",
    oldField: "Character name",
    sent: (name: string, text: string) => ({ name, role: "", description: text }),
  },
] as const;

// Without vitest globals, testing-library does not unmount between tests by itself.
afterEach(cleanup);

const names = () => screen.queryAllByRole("heading", { level: 3 }).map((h) => h.textContent);
const LONG = "First line.\nSecond line.\n\nA fourth, after a blank one, which the card cuts.";

describe.each(KINDS)("the list of $nouns", ({ noun, nouns, Section, put, row, nameField, textField, oldField, sent }) => {
  beforeEach(() => {
    useNovelStore.setState({ bookId: BOOK, loadState: "ready", notes: [], characters: [] });
    put([
      ["r1", "Trieste", "La città nel 1954."],
      ["r2", "Timeline", "The war ends before chapter one."],
      ["r3", "Third", "Trieste again."],
    ]);
    for (const call of [api.post, api.patch, api.del]) vi.mocked(call).mockReset();
    // The server answers the row as it was sent.
    vi.mocked(api.patch).mockImplementation(async (path: string, body: unknown) => ({
      ...row(path.split("/").at(-1)!, "Trieste", LONG),
      ...(body as object),
      updatedAt: "2026-11-30",
    }));
  });
  const search = () => screen.getByRole("searchbox", { name: `Search ${nouns}` });

  describe("search", () => {
    it("narrows the list while the user types, over name and text", async () => {
      const user = userEvent.setup();
      render(<Section bookId={BOOK} />);

      await user.type(search(), "trieste");
      expect(names()).toEqual(["Trieste", "Third"]);

      await user.clear(search());
      await user.type(search(), "1954 CITTA");
      expect(names()).toEqual(["Trieste"]);
    });

    it("gets the whole list back with the clear button, the focus kept in the field", async () => {
      const user = userEvent.setup();
      render(<Section bookId={BOOK} />);
      expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();

      await user.type(search(), "war");
      expect(names()).toEqual(["Timeline"]);
      await user.click(screen.getByRole("button", { name: "Clear search" }));

      expect(names()).toEqual(["Trieste", "Timeline", "Third"]);
      expect(search()).toHaveValue("");
      expect(search()).toHaveFocus();
    });

    it("says that nothing matches and offers to clear the search", async () => {
      const user = userEvent.setup();
      render(<Section bookId={BOOK} />);

      await user.type(search(), "zorro");
      expect(names()).toEqual([]);
      expect(screen.getByText(new RegExp(`No ${nouns} match`))).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: `Show all ${nouns}` }));
      expect(names()).toEqual(["Trieste", "Timeline", "Third"]);
    });
  });

  describe("by role and name", () => {
    it("the name opens its row, and Delete says which row it acts on", () => {
      render(<Section bookId={BOOK} />);
      expect(screen.getByRole("button", { name: "Trieste" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Delete Timeline" })).toBeInTheDocument();
    });

    it("names the fields of an open row and of a new one", async () => {
      const user = userEvent.setup();
      const { container } = render(<Section bookId={BOOK} />);
      vi.mocked(api.post).mockResolvedValue(row("new", "", ""));
      await user.click(screen.getByRole("button", { name: `+ New ${noun}` }));
      expect(screen.getByRole("textbox", { name: nameField })).toHaveFocus();
      expectNamed(container);
      await user.click(screen.getByRole("button", { name: `Back to ${nouns}` }));
      await user.click(screen.getByRole("button", { name: "Trieste" }));
      expect(screen.getByRole("textbox", { name: nameField })).toHaveValue("Trieste");
      expect(screen.getByRole("textbox", { name: textField })).toHaveValue("La città nel 1954.");
      expectNamed(container);
    });
  });

  // GitHub issue #304 (11-real-book-test/28).
  describe("a new row", () => {
    const newRow = async () => {
      const user = userEvent.setup();
      render(<Section bookId={BOOK} />);
      await user.click(screen.getByRole("button", { name: `+ New ${noun}` }));
      return user;
    };
    beforeEach(() => {
      vi.mocked(api.post).mockResolvedValue(row("new", "", ""));
      vi.mocked(api.del).mockResolvedValue(undefined);
    });

    it("opens at once with the focus in its name, before the server has answered, and the old form is gone", async () => {
      vi.mocked(api.post).mockReturnValue(new Promise(() => undefined));
      await newRow();

      expect(api.post).toHaveBeenCalledExactlyOnceWith(`/novel/${BOOK}/${nouns}`, {});
      expect(screen.getByRole("textbox", { name: nameField })).toHaveFocus();
      expect(screen.getByRole("textbox", { name: nameField })).toHaveValue("");
      expect(screen.getByRole("textbox", { name: textField })).toHaveValue("");
      expect(names()).toEqual([]);
      expect(screen.queryByRole("textbox", { name: oldField })).not.toBeInTheDocument();
      for (const gone of ["Create", "Cancel"]) expect(screen.queryByRole("button", { name: gone })).not.toBeInTheDocument();
    });

    it("saves what is typed into the row the server made, also when typed before its answer", async () => {
      let answer!: (made: Note | Character) => void;
      vi.mocked(api.post).mockReturnValue(new Promise((resolve) => (answer = resolve)));
      const user = await newRow();
      await user.type(screen.getByRole("textbox", { name: nameField }), "Harbour");
      await user.type(screen.getByRole("textbox", { name: textField }), "Cold.");
      answer(row("new", "", ""));

      await waitFor(() => expect(api.patch).toHaveBeenCalled(), { timeout: 2000 });
      expect(api.patch).toHaveBeenCalledExactlyOnceWith(`/novel/${BOOK}/${nouns}/new`, expect.objectContaining(sent("Harbour", "Cold.")));
      expect(screen.getByRole("textbox", { name: textField })).toHaveValue("Cold.");
    });

    it("going back from an empty one deletes it: no empty row is left in the list", async () => {
      const user = await newRow();
      await user.type(screen.getByRole("textbox", { name: nameField }), "x{Backspace}");
      await user.click(screen.getByRole("button", { name: `Back to ${nouns}` }));

      await waitFor(() => expect(api.del).toHaveBeenCalledExactlyOnceWith(`/novel/${BOOK}/${nouns}/new`));
      await waitFor(() => expect(names()).toEqual(["Trieste", "Timeline", "Third"]));
      // Nothing typed is waiting to be saved into a row that is gone.
      await new Promise((done) => setTimeout(done, 700));
      expect(api.patch).not.toHaveBeenCalled();
    });

    it("going back from one with a name alone keeps it", async () => {
      const user = await newRow();
      await user.type(screen.getByRole("textbox", { name: nameField }), "Harbour");
      await user.click(screen.getByRole("button", { name: `Back to ${nouns}` }));

      await waitFor(() => expect(names()).toEqual(["Trieste", "Timeline", "Third", "Harbour"]), { timeout: 2000 });
      expect(api.del).not.toHaveBeenCalled();
    });

    it("says so and returns to the list when the server does not make it", async () => {
      vi.mocked(api.post).mockRejectedValue(new Error("offline"));
      await newRow();
      await waitFor(() => expect(names()).toEqual(["Trieste", "Timeline", "Third"]));
    });
  });

  // GitHub issue #274 (11-real-book-test/13).
  describe("deleting", () => {
    it("asks first: one click arms the button, the second deletes", async () => {
      vi.mocked(api.del).mockResolvedValue(undefined);
      const user = userEvent.setup();
      render(<Section bookId={BOOK} />);

      await user.click(screen.getByRole("button", { name: "Delete Trieste" }));
      expect(api.del).not.toHaveBeenCalled();
      const armed = screen.getByRole("button", { name: "Delete Trieste, sure?" });
      expect(armed).toHaveTextContent("sure?");

      await user.click(armed);
      expect(api.del).toHaveBeenCalledExactlyOnceWith(`/novel/${BOOK}/${nouns}/r1`);
      await waitFor(() => expect(names()).toEqual(["Timeline", "Third"]));
    });

    it("forgets the first click when the user goes elsewhere", async () => {
      const user = userEvent.setup();
      render(<Section bookId={BOOK} />);
      await user.click(screen.getByRole("button", { name: "Delete Trieste" }));
      await user.click(search());
      expect(screen.getByRole("button", { name: "Delete Trieste" })).toHaveTextContent("Delete");
      expect(api.del).not.toHaveBeenCalled();
    });
  });

  // GitHub issues #270 (11-real-book-test/09) and #276 (11-real-book-test/15).
  describe("the order", () => {
    const card = (name: string) => screen.getByRole("heading", { level: 3, name }).closest("[draggable]");
    const drop = (onto: string, dragged: string) => fireEvent.drop(card(onto)!, { dataTransfer: { getData: () => dragged } });

    it("a row dropped on another takes its place, here and on the server", async () => {
      vi.mocked(api.post).mockResolvedValue({ ok: true });
      render(<Section bookId={BOOK} />);

      drop("Trieste", "r3");
      await waitFor(() => expect(names()).toEqual(["Third", "Trieste", "Timeline"]));
      expect(api.post).toHaveBeenCalledExactlyOnceWith(`/novel/${BOOK}/${nouns}/reorder`, { ids: ["r3", "r1", "r2"] });

      drop("Timeline", "r3");
      await waitFor(() => expect(names()).toEqual(["Trieste", "Timeline", "Third"]));
    });

    it("a row dropped on itself asks nothing", () => {
      render(<Section bookId={BOOK} />);
      drop("Trieste", "r1");
      expect(api.post).not.toHaveBeenCalled();
    });

    it("no drag while a search filters the list", async () => {
      const user = userEvent.setup();
      render(<Section bookId={BOOK} />);
      expect(card("Trieste")).not.toBeNull();
      await user.type(search(), "trieste");
      expect(card("Trieste")).toBeNull();
    });

    it("while a row is dragged it is faded, and the card under the pointer is outlined until the pointer leaves or the drag ends", () => {
      const OUTLINE = "outline-[color:var(--primary)]";
      render(<Section bookId={BOOK} />);
      fireEvent.dragStart(card("Trieste")!, { dataTransfer: { setData: vi.fn() } });
      expect(card("Trieste")).toHaveClass("opacity-40");
      expect(card("Timeline")).not.toHaveClass("opacity-40");

      fireEvent.dragOver(card("Trieste")!, { dataTransfer: {} });
      expect(card("Trieste")).not.toHaveClass(OUTLINE);
      fireEvent.dragOver(card("Timeline")!, { dataTransfer: {} });
      expect(card("Timeline")).toHaveClass(OUTLINE);
      fireEvent.dragOver(card("Third")!, { dataTransfer: {} });
      expect(card("Timeline")).not.toHaveClass(OUTLINE);
      expect(card("Third")).toHaveClass(OUTLINE);

      fireEvent.dragLeave(card("Third")!, { relatedTarget: document.body });
      expect(card("Third")).not.toHaveClass(OUTLINE);

      fireEvent.dragOver(card("Third")!, { dataTransfer: {} });
      fireEvent.dragEnd(card("Trieste")!);
      expect(card("Third")).not.toHaveClass(OUTLINE);
      expect(card("Trieste")).not.toHaveClass("opacity-40");
    });
  });

  // GitHub issues #275 (11-real-book-test/14), #278 (11-real-book-test/16) and #279 (11-real-book-test/17).
  describe("a row opened", () => {
    beforeEach(() =>
      put([
        ["r1", "Trieste", LONG],
        ["r2", "Empty", ""],
      ]),
    );

    it("the card shows three lines of the text at most", () => {
      render(<Section bookId={BOOK} />);
      expect(screen.getByText(/First line/)).toHaveClass("line-clamp-3");
    });

    it("a click on the card shows the row whole in place of the list, to write in, and Back returns to it", async () => {
      const user = userEvent.setup();
      render(<Section bookId={BOOK} />);
      await user.click(screen.getByText(/First line/));

      expect(screen.getByRole("textbox", { name: nameField })).toHaveValue("Trieste");
      expect(screen.getByRole("textbox", { name: textField })).toHaveValue(LONG);
      expect(names()).toEqual([]);
      for (const gone of ["Edit", "Save", "Cancel"]) expect(screen.queryByRole("button", { name: gone })).not.toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: `Back to ${nouns}` }));
      expect(names()).toEqual(["Trieste", "Empty"]);
      expect(api.patch).not.toHaveBeenCalled();
    });

    it("opens the row a card of Ink's leads to, once, and Back returns to the list", async () => {
      // `11-real-book-test/36` (issue #331).
      const user = userEvent.setup();
      useUIStore.setState({ rowToOpen: { what: noun, id: "r1" } });
      render(<Section bookId={BOOK} />);

      expect(await screen.findByRole("textbox", { name: nameField })).toHaveValue("Trieste");
      expect(useUIStore.getState().rowToOpen).toBeNull();
      await user.click(screen.getByRole("button", { name: `Back to ${nouns}` }));
      expect(names()).toEqual(["Trieste", "Empty"]);
    });

    it("leaves alone a row to open that is the other list's", () => {
      const other = noun === "note" ? "character" : "note";
      useUIStore.setState({ rowToOpen: { what: other, id: "r1" } });
      render(<Section bookId={BOOK} />);
      expect(names()).toEqual(["Trieste", "Empty"]);
      expect(useUIStore.getState().rowToOpen).toEqual({ what: other, id: "r1" });
      useUIStore.setState({ rowToOpen: null });
    });

    it("going back from a row emptied of everything deletes it", async () => {
      vi.mocked(api.del).mockResolvedValue(undefined);
      const user = userEvent.setup();
      render(<Section bookId={BOOK} />);
      await user.click(screen.getByRole("button", { name: "Trieste" }));
      await user.clear(screen.getByRole("textbox", { name: nameField }));
      await user.clear(screen.getByRole("textbox", { name: textField }));
      await user.click(screen.getByRole("button", { name: `Back to ${nouns}` }));

      await waitFor(() => expect(names()).toEqual(["Empty"]));
      expect(api.del).toHaveBeenCalledExactlyOnceWith(`/novel/${BOOK}/${nouns}/r1`);
    });

    it("opens from the keyboard, by the button in the card's name", async () => {
      const user = userEvent.setup();
      render(<Section bookId={BOOK} />);
      screen.getByRole("button", { name: "Trieste" }).focus();
      await user.keyboard("{Enter}");
      expect(screen.getByRole("textbox", { name: nameField })).toHaveValue("Trieste");
    });

    it("Delete on a card does not open it", async () => {
      const user = userEvent.setup();
      render(<Section bookId={BOOK} />);
      await user.click(screen.getByRole("button", { name: "Delete Trieste" }));
      expect(names()).toEqual(["Trieste", "Empty"]);
    });

    it("saves by itself after a pause, once, the name and the text as typed", async () => {
      const user = userEvent.setup();
      render(<Section bookId={BOOK} />);
      await user.click(screen.getByRole("button", { name: "Trieste" }));
      await user.type(screen.getByRole("textbox", { name: nameField }), " 1954");
      await user.type(screen.getByRole("textbox", { name: textField }), " More.");
      expect(api.patch).not.toHaveBeenCalled();

      await waitFor(() => expect(api.patch).toHaveBeenCalled(), { timeout: 2000 });
      expect(api.patch).toHaveBeenCalledExactlyOnceWith(
        `/novel/${BOOK}/${nouns}/r1`,
        expect.objectContaining(sent("Trieste 1954", `${LONG} More.`)),
      );
      // The fields keep what was typed: a save does not start them again.
      expect(screen.getByRole("textbox", { name: textField })).toHaveValue(`${LONG} More.`);
    });

    it("going back to the list right after typing still saves, and the card shows it", async () => {
      const user = userEvent.setup();
      render(<Section bookId={BOOK} />);
      await user.click(screen.getByRole("button", { name: "Trieste" }));
      await user.type(screen.getByRole("textbox", { name: nameField }), " 1954");
      await user.click(screen.getByRole("button", { name: `Back to ${nouns}` }));

      await waitFor(() => expect(names()).toEqual(["Trieste 1954", "Empty"]), { timeout: 2000 });
      expect(api.patch).toHaveBeenCalledTimes(1);
    });
  });
});

// GitHub issue #302 (11-real-book-test/27).
describe("the notes as a list or as a grid", () => {
  const cards = () => screen.getByRole("heading", { level: 3, name: "Trieste" }).closest(".cursor-pointer")!.parentElement!;
  const pressed = (name: string) => screen.getByRole("button", { name }).getAttribute("aria-pressed");
  const grid = async () => {
    const user = userEvent.setup();
    render(<NotesSection bookId={BOOK} />);
    await user.click(screen.getByRole("button", { name: "Grid" }));
    return user;
  };
  beforeEach(() => {
    localStorage.clear();
    useUIStore.setState({ notesView: "list", charactersView: "list" });
    useNovelStore.setState({
      bookId: BOOK,
      loadState: "ready",
      characters: [character("c1", "Anna", "Tall.")],
      notes: [note("r1", "Trieste", "La città nel 1954."), note("r2", "Timeline", "The war ends."), note("r3", "Third", "Trieste again.")],
    });
    for (const call of [api.post, api.patch, api.del]) vi.mocked(call).mockReset();
  });

  it("is a list until the user chooses the grid, which shows the same notes in the same order", async () => {
    const user = userEvent.setup();
    render(<NotesSection bookId={BOOK} />);
    expect([pressed("List"), pressed("Grid")]).toEqual(["true", "false"]);
    expect(cards()).not.toHaveClass("grid");

    await user.click(screen.getByRole("button", { name: "Grid" }));
    expect([pressed("List"), pressed("Grid")]).toEqual(["false", "true"]);
    expect(cards()).toHaveClass("grid");
    expect(names()).toEqual(["Trieste", "Timeline", "Third"]);

    await user.click(screen.getByRole("button", { name: "List" }));
    expect(cards()).not.toHaveClass("grid");
  });

  it("keeps the choice for the next visit, one for every book", async () => {
    await grid();
    expect(JSON.parse(localStorage.getItem("ink:ui")!).state).toEqual({ notesView: "grid", charactersView: "list" });

    // A reload: the store starts again and reads what the browser kept.
    useUIStore.setState({ notesView: "list" }, false);
    localStorage.setItem("ink:ui", JSON.stringify({ state: { notesView: "grid" }, version: 0 }));
    await useUIStore.persist.rehydrate();
    expect(useUIStore.getState().notesView).toBe("grid");
  });

  it("searches, opens and deletes in the grid as in the list", async () => {
    vi.mocked(api.del).mockResolvedValue(undefined);
    const user = await grid();
    await user.type(screen.getByRole("searchbox", { name: "Search notes" }), "trieste");
    expect(names()).toEqual(["Trieste", "Third"]);
    expect(cards()).toHaveClass("grid");

    await user.click(screen.getByRole("button", { name: "Delete Third" }));
    await user.click(screen.getByRole("button", { name: "Delete Third, sure?" }));
    await waitFor(() => expect(names()).toEqual(["Trieste"]));

    await user.click(screen.getByRole("button", { name: "Trieste" }));
    expect(screen.getByRole("textbox", { name: "Note" })).toHaveValue("La città nel 1954.");
    await user.click(screen.getByRole("button", { name: "Back to notes" }));
    expect(pressed("Grid")).toBe("true");
  });

  it("a note dropped on another in the grid takes its place", async () => {
    vi.mocked(api.post).mockResolvedValue({ ok: true });
    await grid();
    fireEvent.drop(cards().firstElementChild!, { dataTransfer: { getData: () => "r3" } });
    await waitFor(() => expect(names()).toEqual(["Third", "Trieste", "Timeline"]));
    expect(api.post).toHaveBeenCalledExactlyOnceWith(`/novel/${BOOK}/notes/reorder`, { ids: ["r3", "r1", "r2"] });
  });

  it("the characters have the same two buttons and a choice of their own, kept too", async () => {
    const user = userEvent.setup();
    useUIStore.setState({ charactersView: "list" });
    render(<CharactersSection bookId={BOOK} />);
    const cards = () => screen.getByRole("heading", { level: 3, name: "Anna" }).closest(".cursor-pointer")!.parentElement!;
    expect(cards()).not.toHaveClass("grid");

    await user.click(screen.getByRole("button", { name: "Grid" }));
    expect(cards()).toHaveClass("grid");
    expect(pressed("Grid")).toBe("true");
    expect(JSON.parse(localStorage.getItem("ink:ui")!).state).toEqual({ notesView: "list", charactersView: "grid" });
  });
});

// Pitch 32 (`32-ink-memory/03`, issue #308): Ink saves into a note the user has open.
describe("a note open while Ink saves into it", () => {
  const inks = (content: string) => bookTakes(BOOK, { type: "notes", notes: [{ ...note("n1", "Voice", content), updatedAt: "2026-12-02" }] });
  beforeEach(() => {
    useNovelStore.setState({ bookId: BOOK, loadState: "ready", revision: 0, characters: [], notes: [note("n1", "Voice", "Dry.")] });
    vi.mocked(api.patch).mockReset();
  });

  it("shows what Ink added, with no reload", async () => {
    const user = userEvent.setup();
    render(<NotesSection bookId={BOOK} />);
    await user.click(screen.getByRole("button", { name: "Voice" }));
    act(() => inks("Dry.\n\nShort sentences."));
    expect(screen.getByRole("textbox", { name: "Note" })).toHaveValue("Dry.\n\nShort sentences.");
  });

  it("keeps what the user is typing: the event is held back, and the save that follows starts from the version the field had", async () => {
    // What the server answers is not this test's: only what the save was sent with.
    vi.mocked(api.patch).mockResolvedValue({ ...note("n1", "Voice", "Dry. Mine."), updatedAt: "2026-12-03" });
    const user = userEvent.setup();
    render(<NotesSection bookId={BOOK} />);
    await user.click(screen.getByRole("button", { name: "Voice" }));
    await user.type(screen.getByRole("textbox", { name: "Note" }), " Mine.");
    act(() => inks("Dry.\n\nShort sentences."));

    expect(screen.getByRole("textbox", { name: "Note" })).toHaveValue("Dry. Mine.");
    await waitFor(() => expect(api.patch).toHaveBeenCalled(), { timeout: 2000 });
    expect(api.patch).toHaveBeenCalledWith(`/novel/${BOOK}/notes/n1`, { title: "Voice", content: "Dry. Mine.", baseUpdatedAt: "2026-11-13" });
  });
});

describe("what only one of the two lists has", () => {
  beforeEach(() => {
    useNovelStore.setState({ bookId: BOOK, loadState: "ready", notes: [], characters: [] });
    vi.mocked(api.patch).mockReset();
    vi.mocked(api.patch).mockImplementation(async (_path: string, body: unknown) => ({
      ...character("c1", "Anna", "", "protagonist"),
      ...(body as object),
    }));
  });

  it("a note with no title is Untitled, on its card and on its Delete", () => {
    useNovelStore.setState({ notes: [note("n1", "", "With no title.")] });
    render(<NotesSection bookId={BOOK} />);
    expect(names()).toEqual(["Untitled"]);
    expect(screen.getByRole("button", { name: "Delete Untitled" })).toBeInTheDocument();
  });

  it("a character's role is on its card, in its fields and under the search", async () => {
    useNovelStore.setState({ characters: [character("c1", "Anna", "", "protagonist"), character("c2", "Bruno", "", "antagonist")] });
    const user = userEvent.setup();
    render(<CharactersSection bookId={BOOK} />);
    expect(screen.getByText("protagonist")).toBeInTheDocument();

    await user.type(screen.getByRole("searchbox", { name: "Search characters" }), "ANTAG");
    expect(names()).toEqual(["Bruno"]);
    await user.click(screen.getByRole("button", { name: "Bruno" }));
    expect(screen.getByRole("textbox", { name: "Role" })).toHaveValue("antagonist");
  });

  it("a character with no name is Unnamed, on its card and on its Delete, and an emptied name is saved", async () => {
    useNovelStore.setState({ characters: [character("c1", "Anna", "Tall.", "protagonist"), character("c2", "", "Short.")] });
    const user = userEvent.setup();
    render(<CharactersSection bookId={BOOK} />);
    expect(names()).toEqual(["Anna", "Unnamed"]);
    expect(screen.getByRole("button", { name: "Delete Unnamed" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Anna" }));
    await user.clear(screen.getByRole("textbox", { name: "Name" }));
    await waitFor(() => expect(api.patch).toHaveBeenCalled(), { timeout: 2000 });
    expect(vi.mocked(api.patch).mock.calls[0]![1]).toMatchObject({ name: "", role: "protagonist", description: "Tall." });
  });
});

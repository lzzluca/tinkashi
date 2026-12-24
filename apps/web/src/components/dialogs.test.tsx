// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Book, ImportResult } from "@ink/shared";
import { strFromU8, unzipSync } from "fflate";
import { installDialog } from "../test/dialog";
import { expectNamed } from "../test/names";
import { expectGuideLink } from "../test/guide";
import { BOOK_ID, chaptered, meta, scene, type HeadedScene } from "../test/scenes";

vi.mock("../lib/api", () => ({
  api: { get: vi.fn().mockResolvedValue([]), post: vi.fn(), patch: vi.fn(), del: vi.fn() },
  getToken: () => null,
  setToken: vi.fn(),
  onUnauthorized: vi.fn(),
  streamNDJSON: vi.fn(),
}));
const { api } = await import("../lib/api");
const { useBookStore } = await import("../store/useBookStore");
const { useNovelStore } = await import("../store/useNovelStore");
const { useUIStore } = await import("../store/useUIStore");
const LeftSidebar = (await import("./LeftSidebar")).default;
const SettingsDialog = (await import("./SettingsDialog")).default;
const ScenePanel = (await import("./novel/ScenePanel")).default;

// What jsdom lacks of <dialog>; see the file for what the stand-in does and does not prove.
installDialog();

const BOOK: Book = { id: BOOK_ID, ownerId: "u1", title: "The Harbour", createdAt: "2026-11-13" };

/** A file as a folder picker hands it over: with its path inside the picked folder (and the text() jsdom's File lacks). */
const picked = (path: string, text: string): File =>
  Object.defineProperties(new File([text], path.split("/").at(-1)!, { type: "text/markdown" }), {
    webkitRelativePath: { value: path },
    text: { value: () => Promise.resolve(text) },
  });

// Without vitest globals, testing-library does not unmount between tests by itself.
afterEach(cleanup);
beforeEach(() => {
  useBookStore.setState({ books: [BOOK], activeBookId: BOOK.id });
  useUIStore.setState({ isLeftSidebarOpen: true, isSettingsOpen: false, isImportOpen: false, error: null });
});

describe("the import dialog", () => {
  it("opens as a named modal dialog with the focus inside, and Cancel gives the focus back to its button", async () => {
    const user = userEvent.setup();
    render(<LeftSidebar />);
    const opener = screen.getByRole("button", { name: "Import a folder…" });
    await user.click(opener);

    const dialog = screen.getByRole("dialog", { name: "Import into The Harbour" });
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    expect(within(dialog).getByLabelText("Folder")).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it("closes with Esc and gives the focus back", async () => {
    const user = userEvent.setup();
    render(<LeftSidebar />);
    const opener = screen.getByRole("button", { name: "Import a folder…" });
    await user.click(opener);
    expect(screen.getByRole("dialog", { name: "Import into The Harbour" })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it("closes with a click on the backdrop", async () => {
    const user = userEvent.setup();
    render(<LeftSidebar />);
    await user.click(screen.getByRole("button", { name: "Import a folder…" }));
    // The backdrop is the dialog element itself, outside its content.
    await user.click(screen.getByRole("dialog", { name: "Import into The Harbour" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("stays open while it imports, whatever Esc and the backdrop say, and says what was done when the book is in", async () => {
    const user = userEvent.setup();
    let arrive!: (result: ImportResult) => void;
    vi.mocked(api.post).mockReturnValue(new Promise<ImportResult>((resolve) => (arrive = resolve)));
    render(<LeftSidebar />);
    await user.click(screen.getByRole("button", { name: "Import a folder…" }));
    const dialog = screen.getByRole("dialog", { name: "Import into The Harbour" });
    await user.upload(within(dialog).getByLabelText("Folder"), [picked("My book/scenes/01.md", "She arrives.")]);
    await user.click(await within(dialog).findByRole("button", { name: "Import" }));
    expect(within(dialog).getByRole("button", { name: "Cancel" })).toBeDisabled();

    within(dialog).getByLabelText("Folder").focus();
    await user.keyboard("{Escape}");
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("open");
    await user.click(dialog);
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("open");

    arrive({ status: "done", added: 1, replaced: 0, skipped: 0 });
    expect(await within(dialog).findByText("1 added, 0 replaced, 0 skipped.")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("names the fields a picked folder brings up", async () => {
    const user = userEvent.setup();
    render(<LeftSidebar />);
    await user.click(screen.getByRole("button", { name: "Import a folder…" }));
    const dialog = screen.getByRole("dialog", { name: "Import into The Harbour" });

    await user.upload(within(dialog).getByLabelText("Folder"), [
      picked("My book/scenes/01.md", "# One\n\nShe arrives."),
      picked("My book/plot/a.md", "A woman comes home."),
      picked("My book/plot/b.md", "Another idea."),
    ]);

    expect(await within(dialog).findByRole("combobox", { name: "What scenes/ is" })).toHaveValue("scenes");
    expect(within(dialog).getByRole("combobox", { name: "What plot/ is" })).toHaveValue("plot");
    expect(within(dialog).getByRole("combobox", { name: /Which file in plot\/ is the plot/ })).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: "Import" })).toBeEnabled();
    expectNamed(dialog);
  });

  it("says how many chapters the folders inside the scenes folder make", async () => {
    const user = userEvent.setup();
    render(<LeftSidebar />);
    await user.click(screen.getByRole("button", { name: "Import a folder…" }));
    const dialog = screen.getByRole("dialog", { name: "Import into The Harbour" });

    await user.upload(within(dialog).getByLabelText("Folder"), [
      picked("My book/scenes/00.md", "Before any chapter."),
      picked("My book/scenes/01 Arrival/01.md", "She arrives."),
      picked("My book/scenes/01 Arrival/02.md", "She stays."),
      picked("My book/scenes/02 Epilogue/01.md", "She leaves."),
    ]);
    expect(await within(dialog).findByText(/in 2 chapters/)).toBeInTheDocument();
  });
});

describe("the import window (pitch 10)", () => {
  const open = async () => {
    const user = userEvent.setup();
    render(<LeftSidebar />);
    await user.click(screen.getByRole("button", { name: "Import a folder…" }));
    return { user, dialog: screen.getByRole("dialog", { name: "Import into The Harbour" }) };
  };

  it("says the three rules and that nothing is created before the preview, until a folder is chosen", async () => {
    const { dialog } = await open();
    const rules = within(dialog).getByRole("list", { name: "How a folder is read" });
    expect(within(rules).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "A folder of markdown files, with no folders inside, is imported as scenes.",
      "An underscore in front of a file name (_ideas.md) makes that file a note.",
      "Folders named scenes, characters, notes and plot are read as such; a folder inside scenes is a chapter.",
    ]);
    const preview = within(dialog).getByText(/Nothing is created before the preview/);
    expectGuideLink(within(preview).getByRole("link", { name: "More on how a folder is read" }), "/guide/import/");
    expect(within(dialog).queryByRole("list", { name: "Scenes" })).not.toBeInTheDocument();
  });

  it("lists a plain folder's files under what they become, with the reason, and says the plot is missing plainly", async () => {
    const { user, dialog } = await open();
    await user.upload(within(dialog).getByLabelText("Folder"), [
      picked("Drafts/2. harbour.md", "The harbour."),
      picked("Drafts/_ideas.md", "Loose ideas."),
      picked("Drafts/1. arrival.md", "She arrives."),
    ]);

    const scenes = await within(dialog).findByRole("list", { name: "Scenes" });
    expect(within(scenes).getAllByRole("listitem").map((li) => li.textContent)).toEqual(["1. arrival.md", "2. harbour.md"]);
    expect(within(dialog).getByText(/in the order of the file names/)).toBeInTheDocument();
    const notes = within(dialog).getByRole("list", { name: "Notes" });
    expect(within(notes).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "_ideas.md — underscore in front of the name",
    ]);
    expect(within(dialog).queryByRole("list", { name: "Characters" })).not.toBeInTheDocument();

    expect(within(dialog).getByText(/No plot file/)).toBeInTheDocument();
    expect(within(dialog).queryByText("missing")).not.toBeInTheDocument();
    expect(within(dialog).getByText(/add or remove the underscore in front of its name, and choose the folder again/)).toBeInTheDocument();

    // The rules have given way to the preview; a plain folder has no folder to give a role to.
    expect(within(dialog).queryByRole("list", { name: "How a folder is read" })).not.toBeInTheDocument();
    expect(within(dialog).queryByRole("combobox")).not.toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: "Import" })).toBeEnabled();
    expectNamed(dialog);
  });

  it("names the plot file it found", async () => {
    const { user, dialog } = await open();
    await user.upload(within(dialog).getByLabelText("Folder"), [
      picked("Drafts/one.md", "One."),
      picked("Drafts/plot.md", "A woman comes home."),
    ]);
    expect(await within(dialog).findByText(/Plot: plot\.md/)).toBeInTheDocument();
    expect(within(dialog).queryByText(/No plot file/)).not.toBeInTheDocument();
  });
});

describe("the settings dialog", () => {
  const app = () =>
    render(
      <>
        <LeftSidebar />
        <SettingsDialog />
      </>,
    );

  it("opens from the gear as a named modal dialog; its close button gives the focus back to the gear", async () => {
    const user = userEvent.setup();
    app();
    const gear = screen.getByRole("button", { name: "Settings" });
    await user.click(gear);

    const dialog = screen.getByRole("dialog", { name: "Settings" });
    expect(dialog).toContainElement(document.activeElement as HTMLElement);

    await user.click(within(dialog).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(gear).toHaveFocus();
  });

  it("closes with Esc, gives the focus back, and opens again", async () => {
    const user = userEvent.setup();
    app();
    const gear = screen.getByRole("button", { name: "Settings" });
    await user.click(gear);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(useUIStore.getState().isSettingsOpen).toBe(false);
    expect(gear).toHaveFocus();

    await user.click(gear);
    expect(screen.getByRole("dialog", { name: "Settings" })).toBeInTheDocument();
  });

  it("names every control of its four tabs", async () => {
    const user = userEvent.setup();
    const providers = [{ id: "deepseek", name: "DeepSeek", models: [{ id: "deepseek-flash", name: "DeepSeek V4.1 Flash", tier: "cheap", earlier: false }] }];
    const saved = { provider: "deepseek", chatModel: "deepseek-flash", writerModel: null, keyLast4: "WXYZ" };
    vi.mocked(api.get).mockImplementation((path) => Promise.resolve(path === "/model" ? { providers, saved } : []));
    app();
    await user.click(screen.getByRole("button", { name: "Settings" }));
    const dialog = screen.getByRole("dialog", { name: "Settings" });
    expect(within(dialog).getByRole("checkbox", { name: /Companion/ })).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "Reading" }));
    expect(within(within(dialog).getByRole("group", { name: "Text size" })).getByRole("button", { name: "Large" })).toBeInTheDocument();
    expect(within(dialog).getByRole("group", { name: "Typeface" })).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "Model" }));
    for (const name of ["Provider", "Chat model", "Writer model (optional)"]) {
      expect(await within(dialog).findByRole("combobox", { name })).toBeInTheDocument();
    }
    expect(within(dialog).getByLabelText("API key")).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: "Save" })).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: "Remove the saved key" })).toBeInTheDocument();
    expectNamed(dialog);

    await user.click(within(dialog).getByRole("button", { name: "Account" }));
    expect(within(dialog).getByRole("button", { name: "Log out" })).toBeInTheDocument();
    expectNamed(dialog);
  });
});

describe("Esc with a scene open behind a dialog", () => {
  const scenes = [scene("s1", 0, { title: "The harbour", content: "She arrives." }), scene("s2", 1)];
  beforeEach(() => useNovelStore.setState({ bookId: BOOK_ID, loadState: "ready", meta: meta(), scenes }));

  it("closes the dialog and leaves the scene open", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    useUIStore.setState({ isSettingsOpen: true });
    render(
      <>
        <ScenePanel scene={scenes[0]!} scenes={scenes} bookId={BOOK_ID} onClose={onClose} />
        <SettingsDialog />
      </>,
    );
    expect(screen.getByRole("dialog", { name: "Settings" })).toContainElement(document.activeElement as HTMLElement);

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();

    // With no dialog in the way, Esc is the panel's again.
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("leaves a scene being written in Write", async () => {
    const user = userEvent.setup();
    useUIStore.setState({ isSettingsOpen: true });
    render(
      <>
        <ScenePanel scene={scenes[1]!} scenes={scenes} bookId={BOOK_ID} onClose={() => undefined} />
        <SettingsDialog />
      </>,
    );
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Scene text" })).toBeInTheDocument();
  });
});

describe("the export dialog", () => {
  /** What the browser was asked to download: file name and text. */
  const downloads: { name: string; blob: Blob }[] = [];
  /** jsdom's Blob has no text(). */
  const textOf = (blob: Blob) =>
    new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.readAsText(blob);
    });
  beforeEach(() => {
    downloads.length = 0;
    let last: Blob;
    URL.createObjectURL = (blob: Blob | MediaSource) => ((last = blob as Blob), "blob:test");
    URL.revokeObjectURL = () => undefined;
    HTMLAnchorElement.prototype.click = function (this: HTMLAnchorElement) {
      downloads.push({ name: this.download, blob: last });
    };
  });

  it("offers the book as one file and the zip, by name, and gives the focus back", async () => {
    const user = userEvent.setup();
    render(<LeftSidebar />);
    const opener = screen.getByRole("button", { name: "Export…" });
    await user.click(opener);
    // After the sidebar has loaded the (mocked, empty) book: the book to export.
    useNovelStore.setState({
      bookId: BOOK_ID,
      meta: meta(),
      characters: [],
      notes: [],
      ...chaptered([scene("s1", 0, { content: "She <mark>arrives</mark>.", chapterKind: "chapter", chapterTitle: "One" })]),
    });
    const dialog = screen.getByRole("dialog", { name: "Export the book" });
    expect(within(dialog).getByRole("checkbox", { name: "Include notes and highlights" })).not.toBeChecked();

    await user.click(within(dialog).getByRole("button", { name: "Download the book (.md)" }));
    expect(downloads[0]!.name).toBe("The Harbour.md");
    expect(await textOf(downloads[0]!.blob)).toBe("# The Harbour\n\n## One\n\nShe arrives.\n");

    await user.click(within(dialog).getByRole("checkbox", { name: "Include notes and highlights" }));
    await user.click(within(dialog).getByRole("button", { name: "Download the book (.md)" }));
    expect(await textOf(downloads[1]!.blob)).toContain("She <mark>arrives</mark>.");

    await user.click(within(dialog).getByRole("button", { name: "Download the zip" }));
    expect(downloads[2]!.name).toBe("The Harbour.zip");
    expectNamed(dialog);

    await user.click(within(dialog).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it("is not offered while the book loads, nor after a failed load: only for a book that has loaded", async () => {
    // The previous book's data is in the store until the sidebar asks for this one's.
    useNovelStore.setState({ bookId: "another-book", loadState: "ready" });
    let arrive!: (value: never[]) => void;
    vi.mocked(api.get).mockReturnValue(new Promise((resolve) => (arrive = resolve)));
    const { unmount } = render(<LeftSidebar />);
    expect(useNovelStore.getState()).toMatchObject({ bookId: BOOK_ID, loadState: "loading" });
    expect(screen.getByRole("button", { name: "Export…" })).toBeDisabled();

    arrive([]);
    await waitFor(() => expect(screen.getByRole("button", { name: "Export…" })).toBeEnabled());
    unmount();

    vi.mocked(api.get).mockRejectedValue(new Error("no network"));
    render(<LeftSidebar />);
    await waitFor(() => expect(useNovelStore.getState().loadState).toBe("failed"));
    expect(screen.getByRole("button", { name: "Export…" })).toBeDisabled();
    vi.mocked(api.get).mockResolvedValue([]);
  });

  /** The document part of a downloaded docx (jsdom's Blob has no arrayBuffer() either). */
  const documentOf = async (blob: Blob) => {
    const bytes = await new Promise<ArrayBuffer>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as ArrayBuffer);
      reader.readAsArrayBuffer(blob);
    });
    return strFromU8(unzipSync(new Uint8Array(bytes))["word/document.xml"]!);
  };

  const openExport = async (user: ReturnType<typeof userEvent.setup>, scenes: HeadedScene[]) => {
    render(<LeftSidebar />);
    await user.click(screen.getByRole("button", { name: "Export…" }));
    useNovelStore.setState({ bookId: BOOK_ID, meta: meta(), characters: [], notes: [], ...chaptered(scenes) });
    return screen.getByRole("dialog", { name: "Export the book" });
  };
  const ONE_CHAPTER = [scene("s1", 0, { content: "She <mark>arrives</mark>.", chapterKind: "chapter", chapterTitle: "One" })];

  it("downloads the book as a Word file named after it, first of the two buttons, with the notes and highlights when asked", async () => {
    const user = userEvent.setup();
    const dialog = await openExport(user, ONE_CHAPTER);
    const word = within(dialog).getByRole("button", { name: "Download the book (.docx)" });
    const markdown = within(dialog).getByRole("button", { name: "Download the book (.md)" });
    expect(word.compareDocumentPosition(markdown) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    await user.click(word);
    await waitFor(() => expect(downloads).toHaveLength(1));
    expect(downloads[0]!.name).toBe("The Harbour.docx");
    expect(downloads[0]!.blob.type).toBe("application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    const plain = await documentOf(downloads[0]!.blob);
    expect(plain).toContain("The Harbour");
    expect(plain).toContain('<w:pStyle w:val="Heading1"/>');
    expect(plain).not.toContain("<w:highlight");

    await user.click(within(dialog).getByRole("checkbox", { name: "Include notes and highlights" }));
    await user.click(word);
    await waitFor(() => expect(downloads).toHaveLength(2));
    expect(await documentOf(downloads[1]!.blob)).toContain("<w:highlight");
    expect(within(dialog).queryByRole("alert")).not.toBeInTheDocument();
    expectNamed(dialog);
  });

  it("says that the Word file could not be built, and not that the connection failed, when the writer fails", async () => {
    vi.doMock("../lib/bookDocx", () => ({ bookDocx: () => Promise.reject(new Error("packing failed")) }));
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const user = userEvent.setup();
    const dialog = await openExport(user, ONE_CHAPTER);
    await user.click(within(dialog).getByRole("button", { name: "Download the book (.docx)" }));
    const alert = await within(dialog).findByRole("alert");
    expect(alert).toHaveTextContent(
      "The Word file could not be made. Download the book as .md instead, and please report this.",
    );
    expect(alert).not.toHaveTextContent(/connection/i);
    expect(downloads).toHaveLength(0);
    expect(logged).toHaveBeenCalled();
    logged.mockRestore();
    vi.doUnmock("../lib/bookDocx");
  });

  it("says to check the connection when the Word writer's code cannot be loaded", async () => {
    vi.doMock("../lib/bookDocx", () => {
      throw new Error("no chunk");
    });
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const user = userEvent.setup();
    const dialog = await openExport(user, ONE_CHAPTER);
    await user.click(within(dialog).getByRole("button", { name: "Download the book (.docx)" }));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "The Word file could not be made. Check your connection and try again.",
    );
    expect(downloads).toHaveLength(0);
    expect(logged).toHaveBeenCalled();
    logged.mockRestore();
    vi.doUnmock("../lib/bookDocx");
  });

  it("offers an unticked table of contents, which puts the list of chapters in the Word file", async () => {
    const user = userEvent.setup();
    const dialog = await openExport(user, ONE_CHAPTER);
    const contents = within(dialog).getByRole("checkbox", { name: "Table of contents" });
    expect(contents).not.toBeChecked();

    await user.click(within(dialog).getByRole("button", { name: "Download the book (.docx)" }));
    await waitFor(() => expect(downloads).toHaveLength(1));
    expect(await documentOf(downloads[0]!.blob)).not.toContain("<w:hyperlink");

    await user.click(contents);
    await user.click(within(dialog).getByRole("button", { name: "Download the book (.docx)" }));
    await waitFor(() => expect(downloads).toHaveLength(2));
    expect(await documentOf(downloads[1]!.blob)).toMatch(/<w:hyperlink [^>]*w:anchor="chapter_1"/);
    expectNamed(dialog);
  });

  it("offers no table of contents for a book without chapters", async () => {
    const dialog = await openExport(userEvent.setup(), [scene("s1", 0, { content: "She arrives." }), scene("p", 1, { content: "x", status: "proposed", chapterKind: "chapter" })]);
    expect(within(dialog).getByRole("checkbox", { name: "Include notes and highlights" })).toBeInTheDocument();
    expect(within(dialog).queryByRole("checkbox", { name: "Table of contents" })).not.toBeInTheDocument();
  });
});

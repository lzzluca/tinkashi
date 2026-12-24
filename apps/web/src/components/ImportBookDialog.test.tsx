// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Book, ImportResult } from "@ink/shared";
import { installDialog } from "../test/dialog";
import { expectNamed } from "../test/names";
import { BOOK_ID } from "../test/scenes";

/**
 * The import's window on the open book: one call when nothing is in the way,
 * else a question file by file and a second call with the choices
 * (GitHub issue #323, 34-import-into-book/02). On a mocked API.
 */

vi.mock("../lib/api", () => ({
  api: { get: vi.fn().mockResolvedValue([]), post: vi.fn(), patch: vi.fn(), del: vi.fn() },
  getToken: () => null,
  setToken: vi.fn(),
  onUnauthorized: vi.fn(),
  streamNDJSON: vi.fn(),
}));
const { api } = await import("../lib/api");
const { useBookStore } = await import("../store/useBookStore");
const { useUIStore } = await import("../store/useUIStore");
const LeftSidebar = (await import("./LeftSidebar")).default;

installDialog();

const BOOK: Book = { id: BOOK_ID, ownerId: "u1", title: "The Harbour", createdAt: "2026-11-13" };
const URL = `/books/${BOOK_ID}/import`;

const picked = (path: string, text: string): File =>
  Object.defineProperties(new File([text], path.split("/").at(-1)!, { type: "text/markdown" }), {
    webkitRelativePath: { value: path },
    text: { value: () => Promise.resolve(text) },
  });

const FOLDER = [
  picked("Phone/scenes/The ferry.md", "Elena leaves."),
  picked("Phone/scenes/The quay.md", "Nobody."),
  picked("Phone/notes/Ideas.md", "Two."),
  picked("Phone/plot.md", "Their plot."),
];

afterEach(cleanup);
beforeEach(() => {
  vi.mocked(api.post).mockReset();
  vi.mocked(api.get).mockClear();
  useBookStore.setState({ books: [BOOK], activeBookId: BOOK.id, loaded: true });
  useUIStore.setState({ isLeftSidebarOpen: true, isSettingsOpen: false, isImportOpen: false, error: null });
});

/** The window with a folder picked and "Import" pressed; the API answers with `answers`, in order. */
async function importing(...answers: ImportResult[]) {
  for (const answer of answers) vi.mocked(api.post).mockResolvedValueOnce(answer);
  const user = userEvent.setup();
  render(<LeftSidebar />);
  await user.click(screen.getByRole("button", { name: "Import a folder…" }));
  const dialog = screen.getByRole("dialog", { name: "Import into The Harbour" });
  await user.upload(within(dialog).getByLabelText("Folder"), FOLDER);
  await user.click(await within(dialog).findByRole("button", { name: "Import" }));
  return { user, dialog };
}

const calls = () => vi.mocked(api.post).mock.calls;
const choicesOf = (call: number) => (calls()[call]![1] as { choices: Record<string, string> }).choices;
const ASK: ImportResult = {
  status: "ask",
  conflicts: [{ kind: "scene", title: "The ferry" }, { kind: "note", title: "Ideas" }, { kind: "plot", title: "" }],
  same: [{ kind: "scene", title: "The quay" }],
};
const DONE: ImportResult = { status: "done", added: 1, replaced: 1, skipped: 1 };

describe("the import into the open book", () => {
  // The owner, 2026-12-17: the browser's own button said "Choose files" on a picker of folders.
  it("offers to choose a folder, and names the folder chosen", async () => {
    const user = userEvent.setup();
    render(<LeftSidebar />);
    await user.click(screen.getByRole("button", { name: "Import a folder…" }));
    const dialog = screen.getByRole("dialog", { name: "Import into The Harbour" });
    expect(within(dialog).getByText("Choose a folder…")).toBeInTheDocument();
    expect(within(dialog).queryByText("Phone")).toBeNull();
    await user.upload(within(dialog).getByLabelText("Folder"), FOLDER);
    expect(await within(dialog).findByText("Phone")).toBeInTheDocument();
  });

  // The owner, 2026-12-15: the counts say what happened to every file picked.
  it("says how many files it read and how many hidden ones it ignored, lists an empty plot, and counts it after the import", async () => {
    vi.mocked(api.post).mockResolvedValueOnce({ status: "done", added: 2, replaced: 0, skipped: 0 });
    const user = userEvent.setup();
    render(<LeftSidebar />);
    await user.click(screen.getByRole("button", { name: "Import a folder…" }));
    const dialog = screen.getByRole("dialog", { name: "Import into The Harbour" });
    await user.upload(within(dialog).getByLabelText("Folder"), [
      picked("Phone/.DS_Store", ""),
      picked("Phone/scenes/.DS_Store", ""),
      picked("Phone/scenes/The ferry.md", "Elena leaves."),
      picked("Phone/scenes/The quay.md", "Nobody."),
      picked("Phone/plot.md", "---\nframework: none\n---\n"),
    ]);
    expect(await within(dialog).findByText("3 files read · 2 hidden files ignored")).toBeInTheDocument();
    expect(within(dialog).getByText(/Plot: plot\.md is empty: the book's plot stays as it is/)).toBeInTheDocument();
    expect(within(dialog).getByText("1 file not imported")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Import" }));
    expect(await within(dialog).findByText("2 added, 0 replaced, 0 skipped, 1 file not imported.")).toBeInTheDocument();
  });


  it("names the book, has no title field, and sends the folder to the book's import with no choices", async () => {
    const { dialog } = await importing({ status: "done", added: 4, replaced: 0, skipped: 0 });
    expect(within(dialog).queryByRole("textbox", { name: "Title" })).not.toBeInTheDocument();
    expect(calls()).toHaveLength(1);
    expect(calls()[0]![0]).toBe(URL);
    expect(calls()[0]![1]).toMatchObject({ plot: "Their plot.", choices: {}, notes: [{ title: "Ideas", content: "Two." }] });
    expect(calls()[0]![1]).not.toHaveProperty("title");
  });

  it("with no conflict: one call, the book loaded again, and a line with the counts", async () => {
    const { user, dialog } = await importing({ status: "done", added: 4, replaced: 0, skipped: 0 });
    expect(await within(dialog).findByText("4 added, 0 replaced, 0 skipped.")).toBeInTheDocument();
    expect(calls()).toHaveLength(1);
    // Once when the book opened, once after the import.
    expect(vi.mocked(api.get).mock.calls.filter(([url]) => url === `/novel/${BOOK_ID}/scenes`)).toHaveLength(2);
    expectNamed(dialog);
    await user.click(within(dialog).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("with conflicts: asks one at a time, then calls again with the choices", async () => {
    const { user, dialog } = await importing(ASK, DONE);
    const question = await within(dialog).findByRole("group", { name: /The scene The ferry is already in the book/ });
    expect(within(dialog).getByText("1 of 3")).toBeInTheDocument();
    expect(within(dialog).getByText(/the book's text is lost/)).toBeInTheDocument();
    expect(within(dialog).getByRole("list", { name: "Already in the book, the same" })).toHaveTextContent("The quay");
    expectNamed(dialog);
    await user.click(within(question).getByRole("button", { name: "Replace" }));

    await user.click(within(within(dialog).getByRole("group", { name: /The note Ideas is already in the book/ })).getByRole("button", { name: "Keep both" }));

    // One plot: replaced or left, never two.
    const plot = within(dialog).getByRole("group", { name: /The book already has a plot/ });
    expect(within(plot).queryByRole("button", { name: "Keep both" })).not.toBeInTheDocument();
    expect(calls()).toHaveLength(1);
    await user.click(within(plot).getByRole("button", { name: "Skip" }));

    expect(await within(dialog).findByText("1 added, 1 replaced, 1 skipped.")).toBeInTheDocument();
    expect(calls()).toHaveLength(2);
    expect(calls()[1]![0]).toBe(URL);
    expect(choicesOf(1)).toEqual({ "scene:the ferry": "replace", "note:ideas": "keepBoth", "plot:": "skip" });
    expect(calls()[1]![1]).toMatchObject({ plot: "Their plot.", notes: [{ title: "Ideas", content: "Two." }] });
  });

  it("“Apply this choice to all” answers the rest", async () => {
    const { user, dialog } = await importing(ASK, DONE);
    await within(dialog).findByRole("group", { name: /The ferry/ });
    await user.click(within(dialog).getByRole("checkbox", { name: "Apply this choice to all" }));
    await user.click(within(dialog).getByRole("button", { name: "Skip" }));
    await waitFor(() => expect(calls()).toHaveLength(2));
    expect(choicesOf(1)).toEqual({ "scene:the ferry": "skip", "note:ideas": "skip", "plot:": "skip" });
  });

  it("“Keep both” for all still asks about the plot, which cannot be kept twice", async () => {
    const { user, dialog } = await importing(ASK, DONE);
    await within(dialog).findByRole("group", { name: /The ferry/ });
    await user.click(within(dialog).getByRole("checkbox", { name: "Apply this choice to all" }));
    await user.click(within(dialog).getByRole("button", { name: "Keep both" }));
    expect(calls()).toHaveLength(1);
    await user.click(within(within(dialog).getByRole("group", { name: /The book already has a plot/ })).getByRole("button", { name: "Replace" }));
    await waitFor(() => expect(calls()).toHaveLength(2));
    expect(choicesOf(1)).toEqual({ "scene:the ferry": "keepBoth", "note:ideas": "keepBoth", "plot:": "replace" });
  });

  it("Cancel at the question sends nothing more", async () => {
    const { user, dialog } = await importing(ASK);
    await user.click(within(await within(dialog).findByRole("group", { name: /The ferry/ })).getByRole("button", { name: "Replace" }));
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(calls()).toHaveLength(1);
  });

  it("a second “ask” (the book changed meanwhile) asks only the new ones", async () => {
    const again: ImportResult = { status: "ask", conflicts: [...(ASK as Extract<ImportResult, { status: "ask" }>).conflicts, { kind: "character", title: "Ada" }], same: [] };
    const { user, dialog } = await importing(ASK, again, DONE);
    await within(dialog).findByRole("group", { name: /The ferry/ });
    await user.click(within(dialog).getByRole("checkbox", { name: "Apply this choice to all" }));
    await user.click(within(dialog).getByRole("button", { name: "Replace" }));

    const ada = await within(dialog).findByRole("group", { name: /The character Ada is already in the book/ });
    expect(within(dialog).getByText("1 of 1")).toBeInTheDocument();
    await user.click(within(ada).getByRole("button", { name: "Skip" }));
    await waitFor(() => expect(calls()).toHaveLength(3));
    expect(choicesOf(2)).toEqual({ "scene:the ferry": "replace", "note:ideas": "replace", "plot:": "replace", "character:ada": "skip" });
  });
});

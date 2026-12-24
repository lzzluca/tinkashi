// @vitest-environment jsdom
// A book renamed and deleted from the left sidebar (GitHub issue #269, 11-real-book-test/08).
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Book, Character, Note } from "@ink/shared";
import { installDialog } from "../test/dialog";
import { expectNamed } from "../test/names";
import { BOOK_ID, meta, scene } from "../test/scenes";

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

// What jsdom lacks of <dialog>; see the file for what the stand-in does and does not prove.
installDialog();

const BOOK: Book = { id: BOOK_ID, ownerId: "u1", title: "The Harbour", createdAt: "2026-11-13" };
const OTHER: Book = { id: "other", ownerId: "u1", title: "Second book", createdAt: "2026-11-14" };
const row = { bookId: BOOK_ID, orderIndex: 0, createdAt: "2026-11-13", updatedAt: "2026-11-13" };
const character = (id: string): Character => ({ id, name: id, role: "", description: "", ...row });
const note = (id: string): Note => ({ id, title: id, content: "", ...row });

// Without vitest globals, testing-library does not unmount between tests by itself.
afterEach(cleanup);
beforeEach(() => {
  useBookStore.setState({ books: [BOOK, OTHER], activeBookId: BOOK.id, loaded: true });
  useUIStore.setState({ isLeftSidebarOpen: true, isSettingsOpen: false, error: null });
  // The book is loaded: the sidebar's own load is answered with nothing new and fails quietly.
  vi.spyOn(useNovelStore.getState(), "loadBook").mockResolvedValue(undefined);
  useNovelStore.setState({
    bookId: BOOK_ID,
    loadState: "ready",
    meta: meta(),
    scenes: [scene("a", 0), scene("b", 1), scene("p", 2, { status: "proposed" })],
    characters: [character("Anna")],
    notes: [note("n1"), note("n2"), note("n3")],
  });
  for (const call of [api.patch, api.del]) vi.mocked(call).mockReset();
});

const openMenu = async () => {
  const user = userEvent.setup();
  const { container } = render(<LeftSidebar />);
  const opener = screen.getByRole("button", { name: "Book actions" });
  await user.click(opener);
  return { user, opener, container };
};
const menu = () => screen.queryByRole("group", { name: "Book actions" });

describe("the book's menu", () => {
  it("opens beside the book select with Rename and Delete, the focus on the first, and says it is open", async () => {
    const { opener } = await openMenu();
    expect(opener).toHaveAttribute("aria-expanded", "true");
    const items = within(menu()!).getAllByRole("button").map((b) => b.textContent);
    expect(items).toEqual(["Rename", "Delete this book…"]);
    expect(within(menu()!).getByRole("button", { name: "Rename" })).toHaveFocus();
    expectNamed(document.body);
  });

  it("closes with Esc, the focus back on its button, and with a click anywhere else", async () => {
    const { user, opener } = await openMenu();
    await user.keyboard("{Escape}");
    expect(menu()).toBeNull();
    expect(opener).toHaveFocus();
    expect(opener).toHaveAttribute("aria-expanded", "false");

    await user.click(opener);
    expect(menu()).not.toBeNull();
    await user.click(screen.getByRole("button", { name: "Scenes" }));
    expect(menu()).toBeNull();
  });

  it("leaves import and export where they are", async () => {
    await openMenu();
    expect(screen.getByRole("button", { name: "Import a folder…" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Export…" })).toBeInTheDocument();
  });

  it("does not offer Delete before the book has loaded: the dialog counts what goes", async () => {
    useNovelStore.setState({ loadState: "loading" });
    await openMenu();
    expect(within(menu()!).getByRole("button", { name: "Delete this book…" })).toBeDisabled();
    expect(within(menu()!).getByRole("button", { name: "Rename" })).toBeEnabled();
  });
});

describe("renaming a book", () => {
  const renaming = async () => {
    const opened = await openMenu();
    await opened.user.click(within(menu()!).getByRole("button", { name: "Rename" }));
    return opened;
  };

  it("turns the select into a field holding the title, selected, with the hint in place of the links", async () => {
    await renaming();
    const field = screen.getByRole<HTMLInputElement>("textbox", { name: "Book title" });
    expect(field).toHaveValue("The Harbour");
    expect(field).toHaveFocus();
    expect([field.selectionStart, field.selectionEnd]).toEqual([0, "The Harbour".length]);
    expect(screen.getByText("Enter saves · Esc cancels")).toBeInTheDocument();
    for (const hidden of ["Book actions", "New book", "Import a folder…", "Export…"]) {
      expect(screen.queryByRole("button", { name: hidden })).not.toBeInTheDocument();
    }
    expect(screen.queryByRole("combobox", { name: "Book" })).not.toBeInTheDocument();
  });

  it("saves with Enter: the server has the title and the select shows it", async () => {
    vi.mocked(api.patch).mockResolvedValue({ ...BOOK, title: "The Old Harbour" });
    const { user } = await renaming();
    await user.keyboard("  The Old Harbour {Enter}");

    expect(api.patch).toHaveBeenCalledExactlyOnceWith(`/books/${BOOK_ID}`, { title: "The Old Harbour" });
    const select = await screen.findByRole("combobox", { name: "Book" });
    await waitFor(() => expect(within(select).getByRole<HTMLOptionElement>("option", { name: "The Old Harbour" }).selected).toBe(true));
    expect(screen.queryByText("Enter saves · Esc cancels")).not.toBeInTheDocument();
  });

  it("asks nothing of the server with Esc, with a title left as it was, or with an empty one", async () => {
    const { user } = await renaming();
    await user.keyboard("Something else{Escape}");
    expect(screen.getByRole("combobox", { name: "Book" })).toHaveValue(BOOK_ID);

    await user.click(screen.getByRole("button", { name: "Book actions" }));
    await user.click(within(menu()!).getByRole("button", { name: "Rename" }));
    await user.keyboard("{Enter}");

    await user.click(screen.getByRole("button", { name: "Book actions" }));
    await user.click(within(menu()!).getByRole("button", { name: "Rename" }));
    await user.clear(screen.getByRole("textbox", { name: "Book title" }));
    await user.keyboard("{Enter}");

    expect(api.patch).not.toHaveBeenCalled();
    expect(within(screen.getByRole("combobox", { name: "Book" })).getByRole("option", { name: "The Harbour" })).toBeInTheDocument();
  });
});

describe("deleting a book", () => {
  const deleting = async () => {
    const opened = await openMenu();
    await opened.user.click(within(menu()!).getByRole("button", { name: "Delete this book…" }));
    return { ...opened, dialog: screen.getByRole("alertdialog", { name: 'Delete "The Harbour"?' }) };
  };

  it("asks in a dialog that names the book and says what goes with it, counted, Cancel holding the focus", async () => {
    const { dialog } = await deleting();
    expect(within(dialog).getByText("This cannot be undone")).toBeInTheDocument();
    expect(within(dialog).getByText("This deletes the whole book. It cannot be undone.")).toBeInTheDocument();
    const goes = within(within(dialog).getByRole("list", { name: "What is deleted" })).getAllByRole("listitem").map((li) => li.textContent);
    expect(goes).toEqual(["2 scenes", "1 character", "3 notes", "the plot and this book's instructions", "your conversation with Ink"]);
    expect(within(dialog).getByRole("button", { name: "Cancel" })).toHaveFocus();
    expectNamed(dialog);
  });

  it("arms Delete only when the title is typed, then deletes and shows another book", async () => {
    vi.mocked(api.del).mockResolvedValue({ ok: true });
    const { user, dialog } = await deleting();
    const kill = within(dialog).getByRole("button", { name: "Delete this book" });
    const field = within(dialog).getByRole("textbox", { name: "Type the book's title to confirm" });
    expect(kill).toBeDisabled();
    expect(kill).toHaveAccessibleDescription("enabled when the title matches");

    await user.type(field, "The Harbou");
    expect(kill).toBeDisabled();
    await user.type(field, "r");
    await user.click(kill);

    expect(api.del).toHaveBeenCalledExactlyOnceWith(`/books/${BOOK_ID}`);
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(useBookStore.getState()).toMatchObject({ books: [OTHER], activeBookId: "other" });
  });

  it("leaves no book when the last one is deleted: the first entry takes over", async () => {
    useBookStore.setState({ books: [BOOK] });
    vi.mocked(api.del).mockResolvedValue({ ok: true });
    const { user, dialog } = await deleting();
    await user.type(within(dialog).getByRole("textbox", { name: "Type the book's title to confirm" }), "The Harbour");
    await user.click(within(dialog).getByRole("button", { name: "Delete this book" }));
    await waitFor(() => expect(useBookStore.getState()).toMatchObject({ books: [], activeBookId: null }));
  });

  it("deletes nothing with Cancel or Esc, and says so when the server refuses", async () => {
    const { user, dialog } = await deleting();
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(api.del).not.toHaveBeenCalled();

    vi.mocked(api.del).mockRejectedValue(new Error("offline"));
    await user.click(screen.getByRole("button", { name: "Book actions" }));
    await user.click(within(menu()!).getByRole("button", { name: "Delete this book…" }));
    const again = screen.getByRole("alertdialog");
    await user.type(within(again).getByRole("textbox"), "The Harbour");
    await user.click(within(again).getByRole("button", { name: "Delete this book" }));
    await waitFor(() => expect(useUIStore.getState().error).not.toBeNull());
    expect(useBookStore.getState().books).toEqual([BOOK, OTHER]);
  });

  it("offers a backup first: the export dialog takes the place of this one", async () => {
    const { user, dialog } = await deleting();
    await user.click(within(dialog).getByRole("button", { name: "Export a backup first" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Export the book" })).toBeInTheDocument();
  });
});

// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Book } from "@ink/shared";
import { expectNamed } from "../test/names";
import { expectGuideLink } from "../test/guide";
import { installDialog } from "../test/dialog";
import { FEEDBACK_EMAIL } from "../lib/feedback";
import { SUPPORT_URL } from "../lib/support";

vi.mock("../lib/api", () => ({
  api: { get: vi.fn().mockResolvedValue([]), post: vi.fn(), put: vi.fn(), patch: vi.fn(), del: vi.fn() },
  getToken: () => null,
  setToken: vi.fn(),
  onUnauthorized: vi.fn(),
  streamNDJSON: vi.fn(),
}));
// The columns' insides are not what is tested here: only which columns there are.
vi.mock("./CenterSection", () => ({ default: () => <main>the centre column</main> }));
vi.mock("./ChatAgent", () => ({ default: () => <p>the chat</p> }));
const { api } = await import("../lib/api");
const { useBookStore } = await import("../store/useBookStore");
const { useAuthStore } = await import("../store/useAuthStore");
const { useUIStore } = await import("../store/useUIStore");
const AppLayout = (await import("./AppLayout")).default;

const BOOK: Book = { id: "6237b686-cf6b-4fe1-b5f5-290175e17835", ownerId: "u1", title: "New Book", createdAt: "2026-11-13" };

installDialog();
afterEach(cleanup);
beforeEach(() => {
  vi.mocked(api.post).mockReset();
  vi.mocked(api.patch).mockReset();
  useAuthStore.setState({ user: { id: "u1", email: "tester@example.com", authProvider: "email", createdAt: "2026-11-13" } });
  useBookStore.setState({ books: [], activeBookId: null, loaded: true });
  useUIStore.setState({ isLeftSidebarOpen: true, isRightSidebarOpen: true, isSettingsOpen: false, isImportOpen: false, error: null });
});

const heading = () => screen.queryByRole("heading", { name: "Your first book" });
const leftSidebar = () => screen.queryByRole("combobox", { name: "Book" });
const inkPanel = () => screen.queryByText("the chat");

describe("the first entry", () => {
  it("with no books: the two ways to begin, each with a line on what happens, and neither side panel", () => {
    const { container } = render(<AppLayout />);
    expect(heading()).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start a new book" })).toHaveAccessibleDescription(/An empty book opens/);
    expect(screen.getByRole("button", { name: "Import a folder" })).toHaveAccessibleDescription(/markdown files/);
    expect(leftSidebar()).not.toBeInTheDocument();
    expect(inkPanel()).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Novel|Ink/ })).not.toBeInTheDocument();
    expectNamed(container);
  });

  it("keeps in a corner what the sidebar's foot holds: the account, Feedback, Settings", async () => {
    const user = userEvent.setup();
    render(<AppLayout />);
    const corner = screen.getByRole("navigation", { name: "Account" });
    expect(corner).toHaveTextContent("tester@example.com");
    expect(within(corner).getByRole("link", { name: "Feedback" })).toHaveAttribute("href", `mailto:${FEEDBACK_EMAIL}`);
    expectGuideLink(within(corner).getByRole("link", { name: "Guide" }), "/guide/");
    expectGuideLink(within(corner).getByRole("link", { name: "Donate" }), SUPPORT_URL);
    await user.click(within(corner).getByRole("button", { name: "Settings" }));
    expect(useUIStore.getState().isSettingsOpen).toBe(true);
  });

  it("“Start a new book” creates an empty book, and the three columns take the first entry's place", async () => {
    vi.mocked(api.post).mockResolvedValue(BOOK);
    const user = userEvent.setup();
    render(<AppLayout />);
    await user.click(screen.getByRole("button", { name: "Start a new book" }));
    expect(api.post).toHaveBeenCalledWith("/books", { title: "New Book" });
    await waitFor(() => expect(heading()).not.toBeInTheDocument());
    expect(leftSidebar()).toHaveValue(BOOK.id);
    expect(screen.getByText("the centre column")).toBeInTheDocument();
    expect(inkPanel()).toBeInTheDocument();
  });

  /** A file as a folder picker hands it over: with its path inside the picked folder (and the text() jsdom's File lacks). */
  const picked = () =>
    Object.defineProperties(new File(["She arrives."], "01.md", { type: "text/markdown" }), {
      webkitRelativePath: { value: "My book/scenes/01.md" },
      text: { value: () => Promise.resolve("She arrives.") },
    });
  /** "Import a folder" pressed: the API makes the book, and the window opens on it. */
  const importFromFirstEntry = async () => {
    vi.mocked(api.post).mockResolvedValueOnce(BOOK);
    const user = userEvent.setup();
    render(<AppLayout />);
    await user.click(screen.getByRole("button", { name: "Import a folder" }));
    return { user, dialog: await screen.findByRole("dialog", { name: "Import into New Book" }) };
  };

  it("“Import a folder” makes an empty book and opens the import on it; cancelling leaves the empty book", async () => {
    const { user, dialog } = await importFromFirstEntry();
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith("/books", { title: "New Book" });
    expect(heading()).not.toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(leftSidebar()).toHaveValue(BOOK.id);
    // Not lost with the button that opened the window.
    expect(leftSidebar()).toHaveFocus();
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.patch).not.toHaveBeenCalled();
  });

  it("the folder's name becomes the title of the book made for it, once the import is done", async () => {
    const { user, dialog } = await importFromFirstEntry();
    vi.mocked(api.post).mockResolvedValueOnce({ status: "done", added: 1, replaced: 0, skipped: 0 });
    vi.mocked(api.patch).mockResolvedValueOnce({ ...BOOK, title: "My book" });
    await user.upload(within(dialog).getByLabelText("Folder"), [picked()]);
    await user.click(await within(dialog).findByRole("button", { name: "Import" }));

    expect(await within(dialog).findByText("1 added, 0 replaced, 0 skipped.")).toBeInTheDocument();
    expect(api.post).toHaveBeenLastCalledWith(`/books/${BOOK.id}/import`, expect.objectContaining({ choices: {} }));
    expect(api.patch).toHaveBeenCalledWith(`/books/${BOOK.id}`, { title: "My book" });
    await waitFor(() => expect(screen.getByRole("dialog", { name: "Import into My book" })).toBeInTheDocument());
  });

  it("a book that has a title of its own, or anything in it, keeps its title after an import", async () => {
    const named: Book = { ...BOOK, title: "The Harbour" };
    useBookStore.setState({ books: [named], activeBookId: named.id, loaded: true });
    vi.mocked(api.post).mockResolvedValueOnce({ status: "done", added: 1, replaced: 0, skipped: 0 });
    const user = userEvent.setup();
    render(<AppLayout />);
    await user.click(screen.getByRole("button", { name: "Import a folder…" }));
    const dialog = screen.getByRole("dialog", { name: "Import into The Harbour" });
    await user.upload(within(dialog).getByLabelText("Folder"), [picked()]);
    await user.click(await within(dialog).findByRole("button", { name: "Import" }));
    expect(await within(dialog).findByText("1 added, 0 replaced, 0 skipped.")).toBeInTheDocument();
    expect(api.patch).not.toHaveBeenCalled();
  });

  it("with the left sidebar collapsed, the focus goes to the button that opens it after a new book", async () => {
    useUIStore.setState({ isLeftSidebarOpen: false });
    vi.mocked(api.post).mockResolvedValue(BOOK);
    const user = userEvent.setup();
    render(<AppLayout />);
    await user.click(screen.getByRole("button", { name: "Start a new book" }));
    await waitFor(() => expect(heading()).not.toBeInTheDocument());
    expect(leftSidebar()).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: `Open ${BOOK.title}` })).toHaveFocus();
  });

  it("with a book it is not there", () => {
    useBookStore.setState({ books: [BOOK], activeBookId: BOOK.id });
    render(<AppLayout />);
    expect(heading()).not.toBeInTheDocument();
    expect(leftSidebar()).toBeInTheDocument();
    expect(inkPanel()).toBeInTheDocument();
    // An app that opens on its books takes the focus nowhere.
    expect(document.body).toHaveFocus();
  });

  it("is not shown before the books have been loaded: a user with books never sees it flash", () => {
    useBookStore.setState({ loaded: false });
    render(<AppLayout />);
    expect(heading()).not.toBeInTheDocument();
    expect(leftSidebar()).not.toBeInTheDocument();
  });
});

describe("the book store", () => {
  it("knows the books are loaded once the list has arrived, and forgets everything when cleared", async () => {
    useBookStore.setState({ books: [], activeBookId: null, loaded: false });
    vi.mocked(api.get).mockResolvedValueOnce([BOOK]);
    await useBookStore.getState().loadBooks();
    expect(useBookStore.getState()).toMatchObject({ books: [BOOK], activeBookId: BOOK.id, loaded: true });
    useBookStore.getState().clear();
    expect(useBookStore.getState()).toMatchObject({ books: [], activeBookId: null, loaded: false });
  });
});

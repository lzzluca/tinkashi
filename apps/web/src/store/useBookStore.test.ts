// @vitest-environment jsdom
import { beforeEach, expect, it, vi } from "vitest";
import type { Book } from "@ink/shared";

const book = (id: string): Book => ({ id, ownerId: "owner", title: id, createdAt: "2026-12-10" });
const get = vi.fn<(path: string) => Promise<Book[]>>();
vi.mock("../lib/api", () => ({ api: { get, post: vi.fn(), patch: vi.fn(), del: vi.fn() } }));

/** The store as a reload opens it: read again from localStorage, the books asked of the API. */
async function reload(books: Book[]) {
  vi.resetModules();
  get.mockResolvedValue(books);
  const { useBookStore } = await import("./useBookStore");
  await useBookStore.getState().loadBooks();
  return useBookStore;
}

beforeEach(() => localStorage.clear());

// GitHub issue #399: a reload opened the first book of the list, whichever was open before.
it("opens after a reload the book that was open, and the first one when there was none", async () => {
  const books = [book("first"), book("second")];
  const store = await reload(books);
  expect(store.getState().activeBookId).toBe("first");

  store.getState().setActiveBook("second");
  expect((await reload(books)).getState().activeBookId).toBe("second");
});

it("opens the first book when the one remembered is not among the user's", async () => {
  (await reload([book("first"), book("second")])).getState().setActiveBook("second");
  expect((await reload([book("first")])).getState().activeBookId).toBe("first");
  expect((await reload([])).getState().activeBookId).toBeNull();
});

it("forgets the open book when the session ends", async () => {
  const books = [book("first"), book("second")];
  const store = await reload(books);
  store.getState().setActiveBook("second");
  store.getState().clear();
  expect((await reload(books)).getState().activeBookId).toBe("first");
});

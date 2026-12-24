import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Book } from "@ink/shared";
import { api } from "../lib/api";

interface BookState {
  books: Book[];
  /** The open book. The browser remembers it (localStorage), so a reload opens the same one. */
  activeBookId: string | null;
  /** The list has arrived: only then does an empty `books` mean the user has none. */
  loaded: boolean;
  /** Forgets the books, when the session ends: the next user's are not these. */
  clear: () => void;
  loadBooks: () => Promise<void>;
  setActiveBook: (bookId: string) => void;
  createBook: (title: string) => Promise<void>;
  renameBook: (bookId: string, title: string) => Promise<void>;
  /** The book goes, with everything in it. The active one deleted, another takes its place, or none. */
  deleteBook: (bookId: string) => Promise<void>;
}

export const useBookStore = create<BookState>()(
  persist(
    (set, get) => ({
      books: [],
      activeBookId: null,
      loaded: false,

      clear() {
        set({ books: [], activeBookId: null, loaded: false });
      },

      async loadBooks() {
        const books = await api.get<Book[]>("/books");
        // The book remembered, while it is still the user's: it may be deleted since, or another account's.
        const open = books.find((b) => b.id === get().activeBookId) ?? books[0];
        set({ books, loaded: true, activeBookId: open?.id ?? null });
      },

      setActiveBook(bookId) {
        set({ activeBookId: bookId });
      },

      async createBook(title) {
        const book = await api.post<Book>("/books", { title });
        set((s) => ({ books: [...s.books, book], activeBookId: book.id }));
      },

      async renameBook(bookId, title) {
        const book = await api.patch<Book>(`/books/${bookId}`, { title });
        set((s) => ({ books: s.books.map((b) => (b.id === bookId ? book : b)) }));
      },

      async deleteBook(bookId) {
        await api.del(`/books/${bookId}`);
        set((s) => {
          const books = s.books.filter((b) => b.id !== bookId);
          return { books, activeBookId: s.activeBookId === bookId ? (books[0]?.id ?? null) : s.activeBookId };
        });
      },
    }),
    { name: "ink:book", partialize: ({ activeBookId }) => ({ activeBookId }) },
  ),
);

import { useEffect, useState } from "react";
import type { Book } from "@ink/shared";
import { useUIStore, type ActiveSection } from "../store/useUIStore";
import { useBookStore } from "../store/useBookStore";
import { useAuthStore } from "../store/useAuthStore";
import { useNovelStore } from "../store/useNovelStore";
import { FEEDBACK_MAILTO } from "../lib/feedback";
import GuideLink from "./GuideLink";
import SupportLink from "./SupportLink";
import Sidebar from "./Sidebar";
import ImportBookDialog from "./ImportBookDialog";
import ExportBookDialog from "./ExportBookDialog";
import BookMenu from "./BookMenu";
import DeleteBookDialog from "./DeleteBookDialog";

const SECTIONS: { id: ActiveSection; label: string }[] = [
  { id: "scenes", label: "Scenes" },
  { id: "plot", label: "Plot" },
  { id: "characters", label: "Characters" },
  { id: "notes", label: "Notes" },
  { id: "instructions", label: "Instructions" },
];

/** `focusBook`: the focus starts on the list of books (on the rail's button, collapsed), when the sidebar takes the place of what held it. */
export default function LeftSidebar({ focusBook = false }: { focusBook?: boolean }) {
  const {
    isLeftSidebarOpen,
    toggleLeftSidebar,
    leftSidebarWidth,
    setLeftSidebarWidth,
    activeSection,
    setActiveSection,
    showError,
  } = useUIStore();
  const { books, activeBookId, setActiveBook, createBook, renameBook } = useBookStore();
  const loadBook = useNovelStore((s) => s.loadBook);
  const refreshBook = useNovelStore((s) => s.refreshBook);
  // Until then the store is empty, or holds another book: an export would be an empty file.
  const bookLoaded = useNovelStore((s) => s.bookId === activeBookId && s.loadState === "ready");
  const openSettings = useUIStore((s) => s.openSettings);
  const email = useAuthStore((s) => s.user?.email);
  const { isImportOpen, openImport, closeImport } = useUIStore();
  const [exporting, setExporting] = useState(false);
  const [renaming, setRenaming] = useState(false);
  // The book the delete dialog is about: kept, since the active one changes when it is gone.
  const [deleting, setDeleting] = useState<Book | null>(null);

  const activeBook = books.find((b) => b.id === activeBookId);

  useEffect(() => {
    if (activeBookId) loadBook(activeBookId).catch(showError);
  }, [activeBookId, loadBook, showError]);

  // Back in the foreground, the book may have been changed from another device: it is read again,
  // unless this tab holds something unsaved (the store decides). A failure says nothing: the text shown is still the one loaded.
  useEffect(() => {
    if (!activeBookId) return;
    const onVisible = () => {
      if (document.visibilityState === "visible") refreshBook(activeBookId).catch(() => undefined);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [activeBookId, refreshBook]);

  return (
    <Sidebar
      open={isLeftSidebarOpen}
      onToggle={toggleLeftSidebar}
      side="left"
      width={leftSidebarWidth}
      onResize={setLeftSidebarWidth}
      title="Novel"
      railLabel={activeBook?.title ?? "Novel"}
      focusRail={focusBook}
    >
      <div className="flex items-center gap-2 px-3 py-2">
        {renaming && activeBook ? (
          <input
            aria-label="Book title"
            autoFocus
            defaultValue={activeBook.title}
            onFocus={(e) => e.target.select()}
            onBlur={() => setRenaming(false)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setRenaming(false);
              if (e.key !== "Enter") return;
              const title = e.currentTarget.value.trim();
              setRenaming(false);
              if (title && title !== activeBook.title) renameBook(activeBook.id, title).catch(showError);
            }}
            className="w-full rounded border border-[var(--primary)] bg-[var(--canvas)] px-2 py-1 text-sm text-[var(--ink)] outline-2 outline-offset-2 outline-[var(--primary)]"
          />
        ) : (
          <>
            <select
              aria-label="Book"
              autoFocus={focusBook}
              value={activeBookId ?? ""}
              onChange={(e) => setActiveBook(e.target.value)}
              className="w-full rounded border border-[var(--hairline)] bg-[var(--canvas)] px-2 py-1 text-sm text-[var(--ink)] outline-none"
            >
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
            </select>
            {activeBook && <BookMenu canDelete={bookLoaded} onRename={() => setRenaming(true)} onDelete={() => setDeleting(activeBook)} />}
            <button
              onClick={() => createBook("New Book")}
              title="New book"
              aria-label="New book"
              className="text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              +
            </button>
          </>
        )}
      </div>
      {renaming ? (
        <p className="px-3 pb-2 text-[11px] text-[var(--ink)]">Enter saves · Esc cancels</p>
      ) : (
        <div className="flex gap-3 px-3 pb-2 text-[11px] text-[var(--ink-muted)]">
          <button onClick={openImport} disabled={!activeBook} className="hover:text-[var(--ink)] disabled:opacity-40">
            Import a folder…
          </button>
          <button
            onClick={() => setExporting(true)}
            disabled={!activeBook || !bookLoaded}
            title="Download this book: as one file to read, or as a zip to import again"
            className="hover:text-[var(--ink)] disabled:opacity-40"
          >
            Export…
          </button>
        </div>
      )}
      {isImportOpen && activeBook && <ImportBookDialog book={activeBook} onClose={closeImport} />}
      {exporting && activeBook && <ExportBookDialog book={activeBook} onClose={() => setExporting(false)} />}
      {deleting && (
        <DeleteBookDialog
          book={deleting}
          onClose={() => setDeleting(null)}
          onExport={() => {
            setDeleting(null);
            setExporting(true);
          }}
        />
      )}

      <nav className="px-2">
        {SECTIONS.map((section) => (
          <button
            key={section.id}
            onClick={() => setActiveSection(section.id)}
            className={`w-full rounded px-3 py-2 text-left text-sm transition-colors ${
              activeSection === section.id
                ? "bg-[var(--primary)]/10 font-medium text-[var(--primary)]"
                : "text-[var(--ink)] hover:bg-[var(--hairline)]/60"
            }`}
          >
            {section.label}
          </button>
        ))}
      </nav>

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--hairline)] p-3">
        <p className="flex min-w-0 items-center gap-2 text-xs text-[var(--ink-muted)]" title={email}>
          <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-[var(--primary)] text-[10px] font-bold text-[var(--on-primary)]">
            {email?.[0]?.toUpperCase()}
          </span>
          {/* The initial alone: the address would be cut on a 13" screen (#507); it is the tooltip and in Settings › Account. */}
          <span className="sr-only">{email}</span>
        </p>
        <GuideLink className="shrink-0 text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink)]">Guide</GuideLink>
        <SupportLink className="shrink-0 text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink)]" />
        <a href={FEEDBACK_MAILTO} className="shrink-0 text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink)]">
          Feedback
        </a>
        <button
          type="button"
          onClick={() => openSettings()}
          aria-label="Settings"
          title="Settings"
          className="h-7 w-7 shrink-0 rounded-lg border border-[var(--hairline)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
        >
          ⚙
        </button>
      </div>
    </Sidebar>
  );
}

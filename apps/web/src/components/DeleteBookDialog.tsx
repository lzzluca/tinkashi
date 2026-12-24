import { useEffect, useRef, useState } from "react";
import type { Book } from "@ink/shared";
import { useBookStore } from "../store/useBookStore";
import { useNovelStore } from "../store/useNovelStore";
import { useUIStore } from "../store/useUIStore";
import { useModalDialog } from "./useModalDialog";

const counted = (n: number, noun: string) => (
  <>
    <b className="font-semibold">{n}</b> {noun}
    {n === 1 ? "" : "s"}
  </>
);

/**
 * The one way a book is deleted: a dialog that names it, counts what goes
 * with it (the book is loaded: its menu waits for that), offers an export
 * first, and arms its button only when the title is typed. Cancel holds the
 * focus. A native modal dialog, as the import and the export.
 */
export default function DeleteBookDialog({ book, onClose, onExport }: { book: Book; onClose: () => void; onExport: () => void }) {
  const scenes = useNovelStore((s) => s.scenes.filter((sc) => sc.status === "accepted").length);
  const characters = useNovelStore((s) => s.characters.length);
  const notes = useNovelStore((s) => s.notes.length);
  const deleteBook = useBookStore((s) => s.deleteBook);
  const showError = useUIStore((s) => s.showError);
  const [typed, setTyped] = useState("");
  const [deleting, setDeleting] = useState(false);
  const { ref, close, closeOnBackdrop } = useModalDialog();
  const cancel = useRef<HTMLButtonElement>(null);
  // After the dialog has opened, which puts the focus on its first control.
  useEffect(() => cancel.current?.focus(), []);

  const confirm = async () => {
    setDeleting(true);
    try {
      await deleteBook(book.id);
      close();
    } catch (err) {
      showError(err);
      setDeleting(false);
    }
  };

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby="delete-book-title"
      aria-describedby="delete-book-says"
      onClose={onClose}
      onClick={closeOnBackdrop}
      className="m-auto w-[calc(100vw-32px)] max-w-[440px] overflow-hidden rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-0 text-[var(--ink)] shadow-2xl backdrop:bg-black/45"
    >
      <div className="flex items-center gap-2.5 bg-[var(--error)] px-5 py-3 text-xs font-semibold tracking-wide text-white">
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path d="M9 1.5 17 16H1L9 1.5Z" fill="#fff" />
          <path d="M9 7v4.2" stroke="var(--error)" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="9" cy="13.4" r="1" fill="var(--error)" />
        </svg>
        <span>This cannot be undone</span>
      </div>
      <div className="flex flex-col gap-3.5 p-5 text-xs leading-[19px]">
        <h2 id="delete-book-title" className="text-[15px] font-semibold leading-[22px] [overflow-wrap:anywhere]">
          Delete "{book.title}"?
        </h2>
        <p id="delete-book-says" className="font-semibold">
          This deletes the whole book. It cannot be undone.
        </p>
        <ul aria-label="What is deleted" className="list-disc rounded-lg border border-[var(--error)]/45 bg-[var(--error)]/5 py-2.5 pl-7 pr-3 leading-5">
          <li>{counted(scenes, "scene")}</li>
          <li>{counted(characters, "character")}</li>
          <li>{counted(notes, "note")}</li>
          <li>the plot and this book's instructions</li>
          <li>your conversation with Ink</li>
        </ul>
        <p>
          Want to keep a copy?{" "}
          <button type="button" onClick={onExport} className="font-semibold text-[var(--primary)] underline underline-offset-2">
            Export a backup first
          </button>
        </p>
        <label className="flex flex-col gap-1.5 font-semibold">
          Type the book's title to confirm
          <input
            type="text"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={book.title}
            autoComplete="off"
            className="w-full rounded-md border border-[var(--hairline)] bg-[var(--field)] px-2.5 py-1.5 font-normal outline-none"
          />
        </label>
        <div className="flex flex-wrap items-center justify-end gap-x-2.5 gap-y-2 pt-0.5">
          <span id="delete-book-note" className="mr-auto text-[11px] leading-4">
            enabled when the title matches
          </span>
          <button
            ref={cancel}
            type="button"
            onClick={close}
            className="rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-1.5"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={deleting || typed.trim() !== book.title.trim()}
            aria-describedby="delete-book-note"
            className="rounded-lg border border-[var(--error)] bg-[var(--error)] px-3 py-1.5 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            Delete this book
          </button>
        </div>
      </div>
    </dialog>
  );
}

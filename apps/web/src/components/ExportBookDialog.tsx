import { useState } from "react";
import type { Book } from "@ink/shared";
import { useNovelStore } from "../store/useNovelStore";
import { exportBookZip, fileName } from "../lib/bookFiles";
import { bookMarkdown, manuscript, manuscriptChapters } from "../lib/bookMarkdown";
import { download } from "../lib/download";
import { useModalDialog } from "./useModalDialog";

const DOCX_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

/**
 * The two ways a book leaves the app: as one file, Word or markdown, the book
 * as it reads, chapter by chapter; or as a zip of one file per scene, character and
 * note — the backup an import reads again. A native modal dialog, as the
 * import (see ImportBookDialog for why every way out goes through close()).
 */
export default function ExportBookDialog({ book, onClose }: { book: Book; onClose: () => void }) {
  const [keepMarks, setKeepMarks] = useState(false);
  const [contents, setContents] = useState(false);
  // What stopped the Word file: its code not arriving (the network), or the file not being built.
  const [docxFailed, setDocxFailed] = useState<"load" | "build" | null>(null);
  // A list of the chapters is only offered to a book that has some.
  const hasChapters = useNovelStore((s) => manuscriptChapters(s.chapters, s.scenes).chapters.length > 0);

  const { ref, close, closeOnBackdrop } = useModalDialog();

  const name = fileName(book.title, "book");

  // The docx writer and its library are fetched at the first press, not with the app.
  const downloadDocx = async () => {
    setDocxFailed(null);
    const writer = await import("../lib/bookDocx").catch((error: unknown) => {
      console.error(error);
      setDocxFailed("load");
    });
    if (!writer) return;
    try {
      const { chapters, scenes } = useNovelStore.getState();
      const file = await writer.bookDocx(manuscript(book.title, chapters, scenes, { keepMarks }), { contents });
      download(`${name}.docx`, new Uint8Array(file), DOCX_TYPE);
    } catch (error) {
      console.error(error);
      setDocxFailed("build");
    }
  };

  const downloadBook = () => {
    const { chapters, scenes } = useNovelStore.getState();
    download(`${name}.md`, bookMarkdown(manuscript(book.title, chapters, scenes, { keepMarks })), "text/markdown");
  };

  const downloadZip = () => {
    const { meta, characters, notes, chapters, scenes } = useNovelStore.getState();
    const zip = exportBookZip({ title: book.title, meta, characters, notes, chapters, scenes });
    // A fresh copy: fflate's view may sit on a shared buffer, which Blob rejects.
    download(`${name}.zip`, new Uint8Array(zip), "application/zip");
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby="export-dialog-title"
      onClose={onClose}
      onClick={closeOnBackdrop}
      className="m-auto w-[calc(100vw-32px)] max-w-md rounded-lg bg-[var(--canvas)] p-0 text-[var(--ink)] shadow-xl backdrop:bg-black/30"
    >
      <div className="border-b border-[var(--hairline)] px-5 py-3">
        <h2 id="export-dialog-title" className="text-sm font-semibold text-[var(--ink)]">Export the book</h2>
      </div>

      <div className="space-y-5 px-5 py-4 text-xs">
        <section className="space-y-2">
          <h3 className="font-medium text-[var(--ink)]">The book as one file</h3>
          <p className="text-[var(--ink-muted)]">
            One file to read, send or keep working on, as a Word document or as markdown: the
            title, your chapters as headings, the scenes in narrative order. Proposals are left out.
          </p>
          <label className="flex items-center gap-2 text-[var(--ink)]">
            <input type="checkbox" checked={keepMarks} onChange={(e) => setKeepMarks(e.target.checked)} />
            Include notes and highlights
          </label>
          {hasChapters && (
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 text-[var(--ink)]">
                <input type="checkbox" checked={contents} onChange={(e) => setContents(e.target.checked)} />
                Table of contents
              </label>
              <span className="text-[var(--ink-muted)]">in the Word file only</span>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={downloadDocx}
              className="rounded bg-[var(--primary)] px-3 py-1.5 font-medium text-[var(--on-primary)] hover:bg-[var(--primary-hover)]"
            >
              Download the book (.docx)
            </button>
            <button
              onClick={downloadBook}
              className="rounded border border-[var(--hairline)] px-3 py-1.5 text-[var(--ink)] hover:bg-[var(--surface)]"
            >
              Download the book (.md)
            </button>
          </div>
          {docxFailed && (
            <p role="alert" className="m-0 text-[var(--error)]">
              {docxFailed === "load"
                ? "The Word file could not be made. Check your connection and try again."
                : "The Word file could not be made. Download the book as .md instead, and please report this."}
            </p>
          )}
        </section>

        <section className="space-y-2">
          <h3 className="font-medium text-[var(--ink)]">A backup you can import again</h3>
          <p className="text-[var(--ink-muted)]">
            A zip with one markdown file per scene, character and note, plus the plot and this book's instructions. Chapters are kept.
          </p>
          <button
            onClick={downloadZip}
            className="rounded border border-[var(--hairline)] px-3 py-1.5 text-[var(--ink)] hover:bg-[var(--surface)]"
          >
            Download the zip
          </button>
        </section>
      </div>

      <div className="flex justify-end border-t border-[var(--hairline)] px-5 py-3">
        <button
          onClick={close}
          className="rounded border border-[var(--hairline)] px-3 py-1.5 text-xs text-[var(--ink-muted)] hover:bg-[var(--surface)]"
        >
          Close
        </button>
      </div>
    </dialog>
  );
}

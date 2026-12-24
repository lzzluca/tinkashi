import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { useBookStore } from "../store/useBookStore";
import { useUIStore } from "../store/useUIStore";
import { FEEDBACK_MAILTO } from "../lib/feedback";
import GuideLink from "./GuideLink";
import SupportLink from "./SupportLink";

const CARD =
  "panel flex flex-1 flex-col gap-2 p-5 text-left hover:border-[var(--primary)] disabled:opacity-50";

/**
 * The whole screen while the user has no book: the two ways to begin, and in a
 * corner what the left sidebar's foot holds, since neither side panel is
 * shown. It goes away with the first book.
 */
export default function FirstEntry() {
  const createBook = useBookStore((s) => s.createBook);
  const email = useAuthStore((s) => s.user?.email);
  const { openSettings, openImport, showError } = useUIStore();
  const [creating, setCreating] = useState(false);

  /** On success the first book takes this screen's place; `then` runs on that book. */
  const startNew = (then?: () => void) => {
    setCreating(true);
    createBook("New Book").then(then, (err: unknown) => {
      showError(err);
      setCreating(false);
    });
  };

  return (
    <div className="relative flex h-screen items-center justify-center p-[var(--panel-gap)] text-[var(--ink)]">
      <nav aria-label="Account" className="absolute right-4 top-4 flex items-center gap-3 text-xs text-[var(--ink-muted)]">
        <span className="max-w-[240px] truncate" title={email}>{email}</span>
        <GuideLink className="text-[11px] hover:text-[var(--ink)]">Guide</GuideLink>
        <SupportLink className="text-[11px] hover:text-[var(--ink)]" />
        <a href={FEEDBACK_MAILTO} className="text-[11px] hover:text-[var(--ink)]">
          Feedback
        </a>
        <button
          type="button"
          onClick={() => openSettings()}
          aria-label="Settings"
          title="Settings"
          className="h-7 w-7 shrink-0 rounded-lg border border-[var(--hairline)] hover:text-[var(--ink)]"
        >
          ⚙
        </button>
      </nav>

      <main className="flex w-full max-w-2xl flex-col gap-5">
        <h1 className="m-0 text-center text-2xl font-semibold">Your first book</h1>
        <div className="flex gap-4">
          <button type="button" onClick={() => startNew()} disabled={creating} aria-labelledby="first-new" aria-describedby="first-new-line" className={CARD}>
            <span id="first-new" className="text-sm font-semibold">Start a new book</span>
            <span id="first-new-line" className="text-xs leading-relaxed text-[var(--ink-muted)]">
              An empty book opens. Write the plot, add your scenes and characters, and ask Ink for what is missing.
            </span>
          </button>
          <button type="button" onClick={() => startNew(openImport)} disabled={creating} aria-labelledby="first-import" aria-describedby="first-import-line" className={CARD}>
            <span id="first-import" className="text-sm font-semibold">Import a folder</span>
            <span id="first-import-line" className="text-xs leading-relaxed text-[var(--ink-muted)]">
              You pick a folder of markdown files from your computer and confirm what each part is. It becomes a new book; your files are not changed.
            </span>
          </button>
        </div>
      </main>
    </div>
  );
}

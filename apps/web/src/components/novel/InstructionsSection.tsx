import { useNovelStore } from "../../store/useNovelStore";
import { useUIStore } from "../../store/useUIStore";
import InstructionsField from "../InstructionsField";

/** A book's own instructions for the writer: what belongs to this book only, beside the account's in Settings. */
export default function InstructionsSection({ bookId }: { bookId: string }) {
  const loaded = useNovelStore((s) => s.bookId === bookId && s.loadState === "ready");
  const meta = useNovelStore((s) => s.meta);
  const saveMeta = useNovelStore((s) => s.saveMeta);
  const revision = useNovelStore((s) => s.revision);
  const openSettings = useUIStore((s) => s.openSettings);

  return (
    <div className="flex flex-1 flex-col overflow-y-auto p-6">
      <h2 className="mb-1 text-lg font-semibold text-[var(--ink)]">Instructions</h2>
      <p className="mb-4 text-sm leading-relaxed text-[var(--ink-muted)]">
        How the prose of this book should read, in your own words: a tense, a point of view, a tone, words to avoid. Ink writes
        its scenes that way, and its review does not count it as a defect.
      </p>
      {/* No field until the book is here: typing into an empty one would overwrite its text.
          Keyed by the book, not by the saved row, so a save never resets what is being typed;
          and by the revision, so the saved text shows when it takes the place of what was typed. */}
      {loaded ? (
        <InstructionsField
          key={`${bookId}:${revision}`}
          id="book-instructions"
          label="This book's instructions"
          placeholder="Present tense, first person: Anna tells it. Dry, no metaphors. The city is never named."
          initial={meta?.instructions ?? ""}
          onSave={(instructions) => saveMeta(bookId, { instructions })}
        />
      ) : (
        <p className="text-sm text-[var(--ink-muted)]">Loading…</p>
      )}
      <p role="note" className="mt-4 rounded border border-[var(--hairline)] bg-[var(--field)] p-3 text-xs leading-relaxed text-[var(--ink-muted)]">
        Your account's instructions apply to this book too. Where the two disagree, this book's win.{" "}
        <button
          type="button"
          onClick={() => openSettings("instructions")}
          className="underline hover:text-[var(--ink)]"
        >
          Open Settings › Instructions
        </button>
      </p>
    </div>
  );
}

import { ACCOUNT_INSTRUCTIONS, useStaleStore, type StaleWhat } from "../store/useStaleStore";
import { useUIStore } from "../store/useUIStore";

const SUBJECT: Record<StaleWhat, string> = {
  scene: "This scene was",
  note: "This note was",
  character: "This character was",
  plot: "The plot was",
  instructions: "These instructions were",
};

/**
 * A save refused because the text was changed somewhere else after this tab
 * loaded it (GitHub issue #123, 19-stale-save/01). What the user typed is still in its
 * field; they keep it, saved over the latest version, or take that version,
 * which they can read here first.
 */
export default function StaleSaveBanner({ account = false }: { account?: boolean }) {
  // The account's instructions are edited inside Settings, a modal dialog: nothing outside it can be
  // clicked, so their choice is shown in the dialog itself, and every other one over the app.
  const conflict = useStaleStore((s) => (s.conflict !== null && (s.conflict.key === ACCOUNT_INSTRUCTIONS) === account ? s.conflict : null));
  const clear = useStaleStore((s) => s.clear);
  const showError = useUIStore((s) => s.showError);

  if (!conflict) return null;

  // Cleared first: a keep refused again raises the choice again.
  const keep = () => {
    clear();
    conflict.keep(conflict.data).catch(showError);
  };
  const discard = () => {
    clear();
    conflict.discard();
  };

  return (
    <div
      role="alertdialog"
      aria-labelledby="stale-save-title"
      aria-describedby="stale-save-text"
      className={`flex flex-col gap-3 rounded-md border border-[var(--error)] bg-[var(--surface)] p-4 text-sm text-[var(--ink)] ${
        account ? "" : "fixed left-1/2 top-4 z-50 w-[min(36rem,calc(100vw-2rem))] -translate-x-1/2 shadow-md"
      }`}
    >
      <p className="m-0 leading-relaxed">
        <strong id="stale-save-title" className="text-[var(--error)]">
          Warning
        </strong>{" "}
        <span id="stale-save-text">
          {SUBJECT[conflict.what]} edited somewhere else after you opened it here. What you typed started from an older version.
        </span>
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={keep}
          className="rounded bg-[var(--primary)] px-3 py-1.5 text-xs font-medium text-[var(--on-primary)] hover:bg-[var(--primary-hover)]"
        >
          Keep what I typed here
        </button>
        <button
          type="button"
          onClick={discard}
          className="rounded border border-[var(--hairline)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] hover:bg-[var(--field)]"
        >
          Discard it and load the latest version
        </button>
      </div>
      <div>
        <p id="stale-save-latest" className="m-0 mb-1 text-xs font-semibold text-[var(--ink-muted)]">
          The latest version
        </p>
        {/* Focusable, so the keyboard scrolls a long text. */}
        <div
          tabIndex={0}
          role="group"
          aria-labelledby="stale-save-latest"
          className="max-h-48 overflow-y-auto whitespace-pre-wrap rounded border border-[var(--hairline)] bg-[var(--field)] p-2 text-xs leading-relaxed"
        >
          {conflict.latest || "(empty)"}
        </div>
      </div>
    </div>
  );
}

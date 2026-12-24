/** What a searched list shows when nothing in it matches, with the way back to the whole list. */
export default function NoMatch({ noun, query, onShowAll }: { noun: string; query: string; onShowAll: () => void }) {
  return (
    <div className="py-8 text-center text-sm text-[var(--ink-muted)]">
      <p>
        No {noun} match "{query}".
      </p>
      <button
        type="button"
        onClick={onShowAll}
        className="mt-2 rounded px-3 py-1 text-xs text-[var(--primary)] hover:text-[var(--primary-hover)]"
      >
        Show all {noun}
      </button>
    </div>
  );
}

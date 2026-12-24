import type { ListView } from "../../store/useUIStore";

const VIEWS: { view: ListView; label: string }[] = [
  { view: "list", label: "List" },
  { view: "grid", label: "Grid" },
];

/** The cards' container: one card per row, or as many side by side as the column's width fits. */
export const cardsClass = (view: ListView): string =>
  view === "grid" ? "grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-3" : "space-y-3";

/** The two buttons that choose how a list of cards is shown, the chosen one pressed. */
export default function ListOrGrid({ view, onView }: { view: ListView; onView: (view: ListView) => void }) {
  return (
    <div className="flex gap-1 rounded bg-[var(--surface)] p-0.5">
      {VIEWS.map((v) => (
        <button
          key={v.view}
          onClick={() => onView(v.view)}
          aria-pressed={view === v.view}
          className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
            view === v.view ? "bg-[var(--canvas)] text-[var(--ink)] shadow-sm" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
          }`}
        >
          {v.label}
        </button>
      ))}
    </div>
  );
}

import { useUIStore } from "../store/useUIStore";
import { useBookStore } from "../store/useBookStore";
import PlotSection from "./novel/PlotSection";
import CharactersSection from "./novel/CharactersSection";
import NotesSection from "./novel/NotesSection";
import InstructionsSection from "./novel/InstructionsSection";
import ScenesSection from "./novel/ScenesSection";

export default function CenterSection() {
  const activeSection = useUIStore((s) => s.activeSection);
  const activeBookId = useBookStore((s) => s.activeBookId);

  if (!activeBookId) {
    return (
      <div className="flex flex-1 items-center justify-center text-[var(--ink-muted)]">
        Select a book to start planning
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[var(--panel-radius)] bg-[var(--centre)] bg-(image:--centre-veil)">
      {activeSection === "scenes" && <ScenesSection bookId={activeBookId} />}
      {activeSection !== "scenes" && (
        <div className="panel-prose mx-auto flex min-h-0 w-full max-w-[var(--prose-width)] flex-1 flex-col overflow-hidden border border-[var(--panel-edge)]">
          {activeSection === "plot" && <PlotSection bookId={activeBookId} />}
          {activeSection === "characters" && <CharactersSection bookId={activeBookId} />}
          {activeSection === "notes" && <NotesSection bookId={activeBookId} />}
          {activeSection === "instructions" && <InstructionsSection bookId={activeBookId} />}
        </div>
      )}
    </div>
  );
}

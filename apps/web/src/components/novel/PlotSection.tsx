import { useEffect, useRef } from "react";
import { useNovelStore } from "../../store/useNovelStore";
import { unsaved } from "../../lib/unsaved";

export default function PlotSection({ bookId }: { bookId: string }) {
  const meta = useNovelStore((s) => s.meta);
  const saveMeta = useNovelStore((s) => s.saveMeta);
  const revision = useNovelStore((s) => s.revision);
  const plotRevision = useNovelStore((s) => s.plotRevision);

  const plotTimerRef = useRef<number | null>(null);
  const plotRef = useRef<HTMLTextAreaElement>(null);

  // An uncontrolled textarea: resync only when a different meta row arrives
  // (e.g. book switch, including to a book with no meta yet) or the saved
  // text takes the place of what is shown (`revision`), not on every save,
  // so in-progress typing is never overwritten. `plotRevision`: Ink's plot,
  // shown at once (#591). The same text is not set again, so the cursor stays.
  useEffect(() => {
    const plot = meta?.plot ?? "";
    if (plotRef.current && plotRef.current.value !== plot) plotRef.current.value = plot;
  }, [meta?.id, revision, plotRevision]);

  // Typed and not answered yet (`lib/unsaved`); cleared when nothing was typed since the save left.
  const saveTyped = (value: string) => {
    plotTimerRef.current = null;
    void saveMeta(bookId, { plot: value }).then(() => {
      if (plotTimerRef.current === null) unsaved.clear(`plot:${bookId}`);
    });
  };

  const handlePlotChange = (value: string) => {
    unsaved.mark(`plot:${bookId}`);
    if (plotTimerRef.current) clearTimeout(plotTimerRef.current);
    plotTimerRef.current = window.setTimeout(() => saveTyped(value), 600);
  };

  return (
    <div className="flex flex-1 flex-col overflow-y-auto p-6">
      <h2 className="mb-4 text-lg font-semibold text-[var(--ink)]">Plot</h2>
      <div className="flex flex-1 flex-col">
        <div className="flex flex-1 flex-col">
          <label htmlFor="plot-overview" className="mb-1 block text-sm font-medium text-[var(--ink-muted)]">
            Plot Overview
          </label>
          <textarea
            id="plot-overview"
            ref={plotRef}
            defaultValue={meta?.plot ?? ""}
            onChange={(e) => handlePlotChange(e.target.value)}
            placeholder="Describe the overall plot of the novel..."
            rows={10}
            className="w-full flex-1 rounded border border-[var(--hairline)] bg-[var(--field)] p-3 text-sm leading-relaxed text-[var(--ink)] outline-none placeholder:text-[var(--ink-muted)]"
          />
        </div>
      </div>
    </div>
  );
}

import { useCallback, useRef } from "react";
import type { ReactNode } from "react";

const MIN_WIDTH = 180;
const MAX_WIDTH = 500;

interface SidebarProps {
  open: boolean;
  onToggle: () => void;
  side: "left" | "right";
  width: number;
  onResize: (width: number) => void;
  title: string;
  /** What the closed rail says, when not the title (the book, "Ink · 1 proposal"). */
  railLabel?: string;
  /** A small muted note next to the title (the model's name). */
  titleNote?: string;
  children: ReactNode;
  /** Something that sits on the top edge of the open panel (Ink), in a strip this tall. */
  perch?: ReactNode;
  perchHeight?: number;
  /** The same on the closed rail, above the label. */
  railPerch?: ReactNode;
  railPerchHeight?: number;
  /** The closed rail's button takes the focus as it appears: when the sidebar replaces what held it. */
  focusRail?: boolean;
}

export default function Sidebar({
  open,
  onToggle,
  side,
  width,
  onResize,
  title,
  railLabel,
  titleNote,
  children,
  perch,
  perchHeight = 0,
  railPerch,
  railPerchHeight = 0,
  focusRail = false,
}: SidebarProps) {
  const isLeft = side === "left";
  const startWidthRef = useRef(width);
  const startXRef = useRef(0);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      const delta = e.clientX - startXRef.current;
      const next = isLeft
        ? startWidthRef.current + delta
        : startWidthRef.current - delta;
      onResize(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, next)));
    },
    [isLeft, onResize],
  );

  const handleMouseUp = useCallback(() => {
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  }, [handleMouseMove]);

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault();
    startWidthRef.current = width;
    startXRef.current = e.clientX;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  if (!open) {
    return (
      <div className="relative shrink-0" style={{ width: 28 }}>
        {railPerch && <div className="relative" style={{ height: railPerchHeight }}>{railPerch}</div>}
        <button
          onClick={onToggle}
          autoFocus={focusRail}
          title={`Open ${title}`}
          aria-label={`Open ${railLabel ?? title}`}
          className="panel absolute inset-x-0 bottom-0 flex justify-center pt-3 text-[var(--ink-muted)] hover:text-[var(--ink)]"
          style={{ writingMode: "vertical-rl", top: railPerchHeight }}
        >
          {railLabel ?? title}
        </button>
      </div>
    );
  }

  return (
    <aside style={{ width }} className="flex shrink-0 flex-col">
      {perch && <div className="relative shrink-0" style={{ height: perchHeight }}>{perch}</div>}
      <div className="panel flex min-h-0 flex-1 flex-col overflow-hidden">
      <header className="flex items-center justify-between border-b border-[var(--hairline)] px-3 py-2">
        <span className="text-sm font-semibold text-[var(--ink)]">
          {title}
          {titleNote && <span className="ml-2 text-[10px] font-normal text-[var(--ink-muted)]">{titleNote}</span>}
        </span>
        <button
          onClick={onToggle}
          title="Collapse"
          aria-label={`Collapse ${title}`}
          className="text-[var(--ink-muted)] hover:text-[var(--ink)]"
        >
          {isLeft ? "‹" : "›"}
        </button>
      </header>
      <div className="flex flex-1 overflow-hidden">
        <div className="flex flex-1 flex-col overflow-y-auto">{children}</div>
        <div
          onMouseDown={startResize}
          className={`w-1.5 cursor-col-resize transition-colors hover:bg-[var(--primary)]/30 active:bg-[var(--primary)]/40 ${
            isLeft ? "order-last" : "order-first"
          }`}
          title="Drag to resize"
        />
      </div>
      </div>
    </aside>
  );
}

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const WIDTH = 152;

/**
 * The "…" beside the book select: what is done to the book itself, rarely.
 * The menu is drawn on the page, not in the sidebar, whose panel cuts what
 * leaves it and narrows to 180px; it sits under the button, where the button
 * was when it opened. Esc and a click anywhere else close it.
 */
export default function BookMenu({ canDelete, onRename, onDelete }: { canDelete: boolean; onRename: () => void; onDelete: () => void }) {
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<{ top: number; left: number } | null>(null);
  const open = at !== null;

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!menu.current?.contains(target) && !button.current?.contains(target)) setAt(null);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  // The focus goes back to the button first: what the choice opens gives it back there when it closes.
  const leave = (then?: () => void) => {
    button.current?.focus();
    setAt(null);
    then?.();
  };
  const item = "block w-full rounded px-2 py-1.5 text-left text-xs hover:bg-[var(--hairline)]/60 focus-visible:bg-[var(--hairline)]/60 disabled:opacity-40";

  return (
    <>
      <button
        ref={button}
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          setAt(open ? null : { top: box.bottom + 4, left: Math.max(8, box.right - WIDTH) });
        }}
        title="Book actions"
        aria-label="Book actions"
        aria-expanded={open}
        className={`h-6 w-6 shrink-0 rounded text-center tracking-wider text-[var(--ink)] ${open ? "bg-[var(--hairline)]/60" : ""}`}
      >
        …
      </button>
      {at &&
        createPortal(
          <div
            ref={menu}
            role="group"
            aria-label="Book actions"
            style={{ ...at, width: WIDTH }}
            onKeyDown={(e) => {
              if (e.key === "Escape") leave();
            }}
            className="fixed z-50 rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] p-1 shadow-xl"
          >
            <button autoFocus onClick={() => leave(onRename)} className={`${item} text-[var(--ink)]`}>
              Rename
            </button>
            <button disabled={!canDelete} onClick={() => leave(onDelete)} className={`${item} text-[var(--error)]`}>
              Delete this book…
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}

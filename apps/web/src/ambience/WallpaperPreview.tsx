import { useEffect, useState } from "react";
import { WallpaperScene } from "./Backdrop";
import { useAmbienceStore } from "./store";
import { useModalDialog } from "../components/useModalDialog";

/** How long the line that says how to leave stays before it fades. */
const HINT_MS = 3000;

/**
 * The wallpaper on the whole screen, with nothing of the app over it: a modal dialog of its own, over whatever
 * opened it. Esc closes it as it closes any dialog, and only it; a click anywhere leaves it too. A line says so
 * for a few seconds, fades, and comes back when the pointer moves or the keyboard reaches it.
 */
export default function WallpaperPreview({ onLeave }: { onLeave: () => void }) {
  const { ref } = useModalDialog();
  // The backdrop is away while this is open.
  useEffect(() => {
    const { setPreviewing } = useAmbienceStore.getState();
    setPreviewing(true);
    return () => setPreviewing(false);
  }, []);
  const [hint, setHint] = useState(true);
  useEffect(() => {
    if (!hint) return;
    const fading = setTimeout(() => setHint(false), HINT_MS);
    return () => clearTimeout(fading);
  }, [hint]);

  return (
    <dialog
      ref={ref}
      aria-label="Wallpaper preview"
      onClose={onLeave}
      onClick={onLeave}
      onPointerMove={() => setHint(true)}
      className="room fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-hidden border-0 bg-[var(--canvas)] p-0"
    >
      <div data-testid="wallpaper-scene" aria-hidden="true">
        <WallpaperScene />
      </div>
      <button
        type="button"
        autoFocus
        className={`absolute left-1/2 top-4 -translate-x-1/2 rounded-full bg-black/45 px-4 py-1.5 text-xs text-white transition-opacity duration-500 focus-visible:opacity-100 motion-reduce:transition-none ${hint ? "opacity-100" : "opacity-0"}`}
      >
        Press Esc or click anywhere to leave the preview
      </button>
    </dialog>
  );
}

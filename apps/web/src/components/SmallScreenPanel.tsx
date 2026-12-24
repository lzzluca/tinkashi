import { useSyncExternalStore } from "react";
import FeedbackLine from "./FeedbackLine";

/**
 * Under this width (CSS pixels) the three columns cannot work and the app is
 * not shown. 1024 is the narrowest tablet in landscape (the 1024×768 board);
 * every phone, in either orientation, is under it.
 */
export const MIN_APP_WIDTH = 1024;

const onResize = (changed: () => void) => {
  window.addEventListener("resize", changed);
  return () => window.removeEventListener("resize", changed);
};

/** Whether the window is wide enough for the app, followed as it is resized or turned. */
export function useWideEnough(): boolean {
  return useSyncExternalStore(onResize, () => window.innerWidth >= MIN_APP_WIDTH);
}

/** All a small screen gets: the app is not rendered underneath, and there is no "continue anyway". */
export default function SmallScreenPanel() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4 text-[var(--ink)]">
      <div className="panel w-full max-w-sm space-y-3 p-6 text-center">
        <h1 className="text-lg font-semibold">This test version is made for a desktop screen</h1>
        <p className="text-sm text-[var(--ink-muted)]">Open it on a computer, or on a tablet held sideways.</p>
        <FeedbackLine text="Questions, or something to tell us? Write to" className="border-t border-[var(--hairline)] pt-3" />
      </div>
    </div>
  );
}

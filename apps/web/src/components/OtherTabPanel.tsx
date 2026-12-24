import { useEffect, useState } from "react";

/** One name for the whole app: a tab holds it for as long as it is open. */
const LOCK = "ink";

/**
 * Whether this tab is the one the app works in: `null` until the browser has
 * answered. Two tabs of one browser would save over each other's text
 * (GitHub issue #124, 19-stale-save/02), so the first holds a lock and the others wait for
 * it; the browser hands it on when the holder closes. A browser without the
 * Web Locks API gets the app as before.
 */
export function useOnlyTab(): boolean | null {
  const [mine, setMine] = useState<boolean | null>(() => (navigator.locks ? null : true));

  useEffect(() => {
    const { locks } = navigator;
    if (!locks) return;
    const waiting = new AbortController();
    let release = (): void => undefined;
    // Held until this tab closes, or the effect is cleaned up. The browser
    // answers later: a lock granted after the clean-up (React mounts twice in
    // development) is given back at once, or it would be held for good and
    // the tab would wait for itself.
    const hold = (): Promise<void> => {
      if (waiting.signal.aborted) return Promise.resolve();
      setMine(true);
      return new Promise((resolve) => (release = resolve));
    };
    const ask = async (): Promise<void> => {
      const gotIt = await locks.request(LOCK, { ifAvailable: true }, (lock) => (lock ? hold() : false));
      if (gotIt === false && !waiting.signal.aborted) {
        setMine(false);
        await locks.request(LOCK, { signal: waiting.signal }, hold);
      }
    };
    ask().catch((error: unknown) => {
      // The wait ended because the tab's effect was cleaned up: nothing to report.
      if (!(error instanceof DOMException && error.name === "AbortError")) throw error;
    });
    return () => {
      waiting.abort();
      release();
    };
  }, []);

  return mine;
}

/** All a second tab gets: the app is not rendered underneath and nothing is loaded. */
export default function OtherTabPanel() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4 text-[var(--ink)]">
      <div className="panel w-full max-w-sm space-y-3 p-6 text-center">
        <h1 className="text-lg font-semibold">Ink is open in another tab.</h1>
        <p className="text-sm text-[var(--ink-muted)]">
          To keep your text safe, Ink works in one tab at a time. This tab will start as soon as you close the other one.
        </p>
      </div>
    </div>
  );
}

import { useRef } from "react";
import { unsaved } from "../../lib/unsaved";

/**
 * A row's fields saved by themselves, as the plot is: `typed` takes what a field now holds, and one
 * save of the whole draft leaves 600 ms after the last key. Until it is answered the row is unsaved (`lib/unsaved`).
 * The timer outlives the fields: going back to the list right after typing still saves.
 * `draft` is what the fields hold now; `cancel` drops a save that has not left, for a row that is going.
 */
export function useAutosave<D>(
  key: string,
  saved: D,
  save: (draft: D) => Promise<void>,
): { typed: (change: Partial<D>) => void; draft: () => D; cancel: () => void } {
  const draft = useRef(saved);
  const timer = useRef<number | null>(null);
  return {
    typed: (change) => {
      draft.current = { ...draft.current, ...change };
      unsaved.mark(key);
      if (timer.current) clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        timer.current = null;
        void save(draft.current).then(() => {
          // Cleared only when nothing was typed since the save left.
          if (timer.current === null) unsaved.clear(key);
        });
      }, 600);
    },
    draft: () => draft.current,
    cancel: () => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      unsaved.clear(key);
    },
  };
}

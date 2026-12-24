/**
 * The markup around a selection of a markdown source, as [index of the opening, index of
 * the closing]: the markup whose span touches the selection, whether the selection sits
 * inside it, equals it, takes it halfway or overshoots it (a drag that caught the trailing
 * space). Null: no such markup, so the caller wraps the selection. A symmetric marker
 * (`*`, `**`) counts only as an exact run, so the `*` of a `**` is not italics and a `***`
 * is neither; its runs pair up in order, as markdown itself does.
 */
export function wrappedSpan(value: string, from: number, to: number, before: string, after: string): [number, number] | null {
  if (before === after) {
    const runs = runsOf(value, before);
    for (let i = 0; i + 1 < runs.length; i += 2) {
      const open = runs[i]!;
      const close = runs[i + 1]!;
      if (open <= to && close + after.length >= from) return [open, close];
    }
    return null;
  }
  const open = value.lastIndexOf(before, Math.max(0, to - 1));
  if (open === -1) return null;
  const close = value.indexOf(after, open + before.length);
  if (close === -1 || close + after.length < from) return null;
  if (value.slice(open + before.length, close).includes(before)) return null;
  return [open, close];
}

/** Where `marker` (one character repeated, like `**`) occurs as exactly that run, in order. */
function runsOf(value: string, marker: string): number[] {
  const ch = marker[0]!.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const run = new RegExp(`(?<!${ch})${ch}{${marker.length}}(?!${ch})`, "g");
  return [...value.matchAll(run)].map((m) => m.index);
}

/** What a toolbar action leaves: the new source and the text to keep selected. */
export interface Edit {
  value: string;
  selection: [number, number];
}

/**
 * Toggles markup on [from, to] of a markdown source and keeps the text selected.
 * A selection (or caret) already inside that markup, or one that includes the
 * markup, is unwrapped; anything else is wrapped.
 */
export function toggleWrap(value: string, from: number, to: number, before: string, after = before): Edit {
  const span = wrappedSpan(value, from, to, before, after);
  if (span) {
    const [open, close] = span;
    return {
      value: value.slice(0, open) + value.slice(open + before.length, close) + value.slice(close + after.length),
      selection: [open, close - before.length],
    };
  }
  return {
    value: value.slice(0, from) + before + value.slice(from, to) + after + value.slice(to),
    selection: [from + before.length, to + before.length],
  };
}

const BREAK = "\n\n***\n\n";

/** A scene break on its own line right after `at`, the caret on the line that follows it. */
export function breakAfter(value: string, at: number): Edit {
  const rest = value.slice(at).replace(/^\n+/, "");
  const head = value.slice(0, at).replace(/\n+$/, "");
  return { value: head + BREAK + rest, selection: [head.length + BREAK.length, head.length + BREAK.length] };
}

/** The one span [from, to] of `before` that `after` replaces with `text`: what an edit changed. */
export function changedSpan(before: string, after: string): { from: number; to: number; text: string } {
  let from = 0;
  while (from < before.length && from < after.length && before[from] === after[from]) from++;
  let tail = 0;
  while (tail < before.length - from && tail < after.length - from && before[before.length - 1 - tail] === after[after.length - 1 - tail]) tail++;
  return { from, to: before.length - tail, text: after.slice(from, after.length - tail) };
}

/** Whether the line holding `at` is blank: where a block, like a scene break, can go. */
export function isBlankLine(value: string, at: number): boolean {
  const start = value.lastIndexOf("\n", at - 1) + 1;
  const end = value.indexOf("\n", at);
  return value.slice(start, end === -1 ? value.length : end).trim() === "";
}

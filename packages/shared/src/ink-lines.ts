// ============================================================
// INK'S LINES — what Ink saves by itself into a text the user edits as theirs
// ============================================================
// The book's instructions, its plot, a character's description and a note are
// each one text (pitch 32). Who wrote a line is in the text, not in the data:
// what Ink saves stands under a heading of its own, each piece with the date
// it was saved, where the user reads, edits and deletes it. The same in every
// place Ink saves to. Pure: the date is handed in.

/** The heading Ink's lines stand under. Everything below it, to the end of the text, counts as Ink's. */
export const INK_HEADING = "## Saved by Ink";

/** The date a line of Ink's carries: the day of `now`, in UTC. */
export const inkDate = (now: Date): string => now.toISOString().slice(0, 10);

/** One item of the list under the heading. A text of several lines stays one item: the lines after the first are indented under it. */
const asInkLine = (line: string, date: string): string =>
  `- ${date}: ${line.split("\n").map((own, i) => (i === 0 || own.trim() === "" ? own.trimEnd() : `  ${own}`)).join("\n")}`;

/** Where the heading is, as a line of its own; -1 when the text has none. */
function headingAt(lines: readonly string[]): number {
  return lines.findIndex((line) => line.trimEnd() === INK_HEADING);
}

/**
 * `text` with a line of Ink's added (or a text of several lines, as one
 * item): after the last line under Ink's heading, or, the first time, after a
 * blank line and the heading. What stands above
 * the heading is the user's and is left byte for byte.
 */
export function withInkLine(text: string, line: string, date: string): string {
  if (headingAt(text.split("\n")) !== -1) return `${text.trimEnd()}\n${asInkLine(line, date)}`;
  const gap = text === "" || text.endsWith("\n\n") ? "" : text.endsWith("\n") ? "\n" : "\n\n";
  return `${text}${gap}${INK_HEADING}\n${asInkLine(line, date)}`;
}

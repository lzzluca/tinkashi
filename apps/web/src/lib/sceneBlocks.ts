import { MARK_CLOSE, MARK_OPEN, NOTE } from "./remarkMarks";

// ============================================================
// A scene's markdown as what a word processor carries: paragraphs of styled
// runs and breaks. Pure, and knows nothing of any file format.
//
// Deliberately small: emphasis and strong are read, every other construct
// (lists, quotes, headings, links, code) stays the text the writer typed, a
// paragraph a line. The writer's two marks, when the text still holds them
// (see remarkMarks), are carried too: `<mark>` as highlighted runs, a
// `<!-- note -->` as its text in square brackets. Not a CommonMark parser: delimiters that close two
// nested spans at once with different lengths (`**a *b***`) stay as typed.
// ============================================================

export interface Run {
  text: string;
  bold?: true;
  italics?: true;
  highlight?: true;
}

export type Block = { kind: "paragraph"; runs: Run[] } | { kind: "break" };

type Style = Omit<Run, "text">;

/** A rule on a line of its own: `***`, `---`, `* * *`. */
const RULE = /^([*_-])( *\1){2,}$/;
/** What opens a block that is not a plain paragraph; heading and quote markers are dropped, list markers are text. */
const HEADING_OR_QUOTE = /^(#{1,6} +|(> ?)+)/;
const LIST_ITEM = /^([-*+]|\d+[.)]) +/;

/**
 * Inline markup, tried at each position in this order: a note; a marked
 * passage; a mark tag that has lost its other half, which is dropped as the
 * panel drops it (remarkMarks); an escaped punctuation character; a span between runs of one to three `*`; the same between `_`,
 * which do not count inside a word.
 */
const ESCAPE_OR_EMPHASIS =
  /\\(?<escaped>[!-\/:-@\[-`{-~])|(?<!\*)(?<stars>\*{1,3})(?=[^\s*])(?<starred>[\s\S]*?[^\s*])\k<stars>(?!\*)|(?<![\p{L}\p{N}_])(?<lines>_{1,3})(?=[^\s_])(?<lined>[\s\S]*?[^\s_])\k<lines>(?![\p{L}\p{N}_])/u;
const INLINE = new RegExp(
  `${NOTE.source}|${MARK_OPEN}(?<marked>[\\s\\S]*?)${MARK_CLOSE}|${MARK_OPEN}|${MARK_CLOSE}|${ESCAPE_OR_EMPHASIS.source}`,
  "gu",
);
const NOTES = new RegExp(NOTE.source, "g");

const emphasis = (delimiters: number, style: Style): Style => ({
  ...style,
  ...(delimiters >= 2 ? { bold: true } : {}),
  ...(delimiters !== 2 ? { italics: true } : {}),
});

function inline(text: string, style: Style): Run[] {
  const runs: Run[] = [];
  let at = 0;
  for (const match of text.matchAll(INLINE)) {
    const { note, marked, escaped, stars, starred, lines, lined } = match.groups ?? {};
    runs.push({ text: text.slice(at, match.index), ...style });
    if (note !== undefined) runs.push({ text: note.trim() ? `[${note.trim()}]` : "", ...style });
    else if (marked !== undefined) runs.push(...inline(marked, { ...style, highlight: true }));
    else if (escaped !== undefined) runs.push({ text: escaped, ...style });
    else if (stars !== undefined) runs.push(...inline(starred ?? "", emphasis(stars.length, style)));
    else if (lines !== undefined) runs.push(...inline(lined ?? "", emphasis(lines.length, style)));
    at = match.index + match[0].length;
  }
  runs.push({ text: text.slice(at), ...style });
  return runs;
}

const sameStyle = (a: Run, b: Run) => a.bold === b.bold && a.italics === b.italics && a.highlight === b.highlight;

/** Empty runs gone, neighbours of one style joined. */
function joined(runs: Run[]): Run[] {
  return runs.reduce<Run[]>((out, run) => {
    const last = out.at(-1);
    if (run.text === "") return out;
    if (last && sameStyle(last, run)) return [...out.slice(0, -1), { ...last, text: last.text + run.text }];
    return [...out, run];
  }, []);
}

/** The paragraphs and breaks of a scene's text, in order. */
export function sceneBlocks(markdown: string): Block[] {
  // The source lines of each paragraph: a blank line, a rule or a block marker ends the one before.
  const blocks: (string[] | "break")[] = [];
  let open: string[] | null = null;
  // A note may run over several lines, blank ones too: it is one piece of its paragraph.
  const source = markdown.replace(NOTES, (note) => note.replace(/\s+/g, " "));
  for (const raw of source.split(/\r?\n/)) {
    const line = raw.trim();
    if (line === "") open = null;
    else if (RULE.test(line)) {
      blocks.push("break");
      open = null;
    } else if (open === null || HEADING_OR_QUOTE.test(line) !== HEADING_OR_QUOTE.test(open[0]!) || LIST_ITEM.test(line)) {
      open = [line];
      blocks.push(open);
    } else open.push(line);
  }
  return blocks.flatMap((block): Block[] => {
    if (block === "break") return [{ kind: "break" }];
    const runs = joined(inline(block.map((line) => line.replace(HEADING_OR_QUOTE, "")).join(" "), {}));
    return runs.length > 0 ? [{ kind: "paragraph", runs }] : [];
  });
}

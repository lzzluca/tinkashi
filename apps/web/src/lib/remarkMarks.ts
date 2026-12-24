import type { PhrasingContent, Root, RootContent } from "mdast";
import { visit } from "unist-util-visit";

/**
 * The two marks a writer leaves in the scene text, as the markdown every reader
 * honours: `<mark>…</mark>` for a passage to come back to, `<!-- … -->` for a note
 * hidden in reading. Raw HTML stays off in the renderer: this plugin turns just
 * these two patterns into nodes of their own (a `mark` element, a `.note` span or
 * paragraph) and every other HTML node is shown as the text it was written as:
 * `<<Gli fa male.>>` is dialogue, and markdown reads a tag in it. A mark tag
 * that has lost its other half is dropped.
 */
export default function remarkMarks() {
  return (tree: Root) => {
    visit(tree, (node) => {
      if (!("children" in node)) return;
      const block = node.type === "root" || node.type === "blockquote" || node.type === "listItem";
      node.children = markPairs(node.children, block) as typeof node.children;
    });
  };
}

/** A note in the text, its words captured. The one place the syntax is written. */
export const NOTE = /<!--(?<note>[\s\S]*?)-->/;
/** The two tags around a marked passage. */
export const MARK_OPEN = "<mark>";
export const MARK_CLOSE = "</mark>";

const WHOLE_NOTE = new RegExp(`^${NOTE.source}$`);
const MARK_TAGS = new RegExp(`${MARK_OPEN}|${MARK_CLOSE}`, "g");
const NOTES = new RegExp(NOTE.source, "g");
const NOTES_AND_BLANKS_BEFORE = new RegExp(`[ \\t]*${NOTE.source}`, "g");

type Content = RootContent | PhrasingContent;

function markPairs(children: Content[], block: boolean): Content[] {
  const out: Content[] = [];
  for (let i = 0; i < children.length; i++) {
    const node = children[i]!;
    if (node.type !== "html") {
      out.push(node);
      continue;
    }
    const note = WHOLE_NOTE.exec(node.value);
    if (note) {
      out.push(custom(block ? "p" : "span", { className: "note" }, [{ type: "text", value: (note[1] ?? "").trim() }]));
      continue;
    }
    if (node.value !== MARK_OPEN) {
      if (node.value !== MARK_CLOSE) out.push(asText(node.value, block));
      continue;
    }
    const close = children.findIndex((c, j) => j > i && c.type === "html" && c.value === MARK_CLOSE);
    if (close === -1) continue;
    out.push(custom("mark", {}, children.slice(i + 1, close) as PhrasingContent[]));
    i = close;
  }
  return out;
}

/** The source of an HTML node as text, a paragraph of its own where a block stands. */
function asText(value: string, block: boolean): Content {
  const text: PhrasingContent = { type: "text", value };
  return block ? { type: "paragraph", children: [text] } : text;
}

/** A node mdast-util-to-hast renders as the given element, by its `data` hints. */
function custom(hName: string, hProperties: Record<string, string>, children: PhrasingContent[]): Content {
  return { type: "mark", data: { hName, hProperties }, children } as unknown as Content;
}

/**
 * The text without the writer's notes and without the tags of its marked
 * passages. `blanksBefore` takes the spaces and tabs in front of a note too,
 * for a text that keeps its lines.
 */
export function withoutMarks(text: string, { blanksBefore = false }: { blanksBefore?: boolean } = {}): string {
  return text.replace(blanksBefore ? NOTES_AND_BLANKS_BEFORE : NOTES, "").replace(MARK_TAGS, "");
}

/** The text of a markdown source for a one-line preview: markup, notes and breaks gone. */
export function plainText(markdown: string): string {
  return withoutMarks(markdown)
    .replace(/^\s*(\*{3,}|-{3,}|#+)\s*/gm, "")
    .replace(/(\*{1,3}|_{1,3})(\S[^*_]*?)\1/g, "$2")
    .replace(/\s+/g, " ")
    .trim();
}

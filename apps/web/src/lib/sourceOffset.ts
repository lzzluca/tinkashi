/**
 * Mapping a position in the rendered prose back to the markdown source. Each
 * text node of the rendering is a verbatim run of the source, in source order,
 * so walking the text nodes and finding each one in the source from where the
 * last ended places any node; a node the source does not contain verbatim (the
 * `* * *` break, an escaped character) is skipped. Anything that cannot be
 * placed goes to the end.
 */

/** The source offset of (node, offset), a position inside the rendered prose under `root`. */
export function sourceOffsetOf(root: HTMLElement, source: string, node: Node, offset: number): number {
  const target = node.nodeType === Node.TEXT_NODE ? node : elementStart(node, offset);
  if (!target) return source.length;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let pos = 0;
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    const text = t.textContent ?? "";
    const at = source.indexOf(text, pos);
    if (t === target) return at === -1 ? source.length : at + (node === t ? offset : 0);
    if (at !== -1) pos = at + text.length;
  }
  return source.length;
}

/** A selection edge on an element (not in a text node) stands at the start of its `offset`-th child's first text. */
function elementStart(node: Node, offset: number): Node | null {
  const child = node.childNodes[offset] ?? node.childNodes[node.childNodes.length - 1] ?? null;
  if (!child) return null;
  if (child.nodeType === Node.TEXT_NODE) return child;
  const walker = document.createTreeWalker(child, NodeFilter.SHOW_TEXT);
  return walker.nextNode();
}

/** The source offset of the point (x, y) clicked in the rendered prose. */
export function sourceOffsetAt(root: HTMLElement, source: string, x: number, y: number): number {
  const hit = caretAt(x, y);
  if (!hit) return source.length;
  return sourceOffsetOf(root, source, hit.node, hit.offset);
}

/** The text position under a point: the standard API, or WebKit's older one. */
function caretAt(x: number, y: number): { node: Node; offset: number } | null {
  if (document.caretPositionFromPoint) {
    const p = document.caretPositionFromPoint(x, y);
    return p && { node: p.offsetNode, offset: p.offset };
  }
  const r = document.caretRangeFromPoint(x, y);
  return r && { node: r.startContainer, offset: r.startOffset };
}

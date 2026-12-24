/** The guide's markdown (apps/web/guide/guide.md) as the HTML of its page. Pure, and run at build only: the browser parses no markdown.
 *  Four conventions on top of markdown: `## Title {#id}` gives a section its stable id; italics that start and end with a
 *  double quote (`*"Split scene 4."*`) are an example request; a link to `feedback` is the feedback address; the mark
 *  `<!--contents-->` becomes the table of contents, a link to every such section. */
import { Lexer, Marked } from "marked";
import { FEEDBACK_MAILTO } from "../lib/feedback";

const HEADING_ID = /^(.*?)\s*\{#([a-z][a-z0-9-]*)\}$/;
/** What `script-src 'self'; style-src 'self'` would block (deploy/csp.yml): raw HTML in the source could bring it in. */
const CONTENTS = "<!--contents-->";
const SECTION = /<h2 id="([^"]+)"><span class="t">(.*?)<\/span><\/h2>/g;
const BLOCKED = /<(script|style)\b|<[^>]*\s(style)\s*=/i;

const marked = new Marked({
  walkTokens(token) {
    if (token.type === "link" && token.href === "feedback") token.href = FEEDBACK_MAILTO;
  },
  renderer: {
    heading({ text, depth }) {
      const [, title = text, id] = HEADING_ID.exec(text) ?? [];
      const inner = this.parser.parseInline(Lexer.lexInline(title));
      // The span keeps a section's title above the blot of ink drawn behind it.
      return depth === 2 && id ? `<h2 id="${id}"><span class="t">${inner}</span></h2>\n` : `<h${depth}>${inner}</h${depth}>\n`;
    },
    em({ text, tokens }) {
      const inner = this.parser.parseInline(tokens);
      return /^".*"$/s.test(text) ? `<em class="say">${inner}</em>` : `<em>${inner}</em>`;
    },
  },
});

export function renderGuide(markdown: string): string {
  const parsed = marked.parse(markdown, { async: false });
  const entries = [...parsed.matchAll(SECTION)].map(([, id, title]) => `<li><a href="#${id}">${title}</a></li>`);
  const html = parsed.replace(CONTENTS, () => `<nav class="contents" aria-label="Contents"><ol>${entries.join("")}</ol></nav>`);
  const blocked = BLOCKED.exec(html);
  if (blocked) throw new Error(`The guide's HTML holds an inline ${blocked[1] ?? blocked[2]}, which the content security policy blocks.`);
  return html;
}

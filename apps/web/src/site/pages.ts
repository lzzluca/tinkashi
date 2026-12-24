/** The site's pages from markdown: the privacy notice and the terms (src/legal/, the one copy of each, which the app
 *  links to) and the blog (blog/<date>-<slug>.md, a post a file). Each goes into the shell the build made of
 *  site/page.html, its stylesheets already files of the build, at the mark `<!--page-->`. Pure: the plugin reads the
 *  files and writes what this returns. */
import { Marked } from "marked";
import { withSearchTags } from "./search";

const MARK = "<!--page-->";
const TITLE = /<title>([^<]*)<\/title>/;
const POST_FILE = /^(\d{4}-\d{2}-\d{2})-([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/;

const marked = new Marked({ gfm: true });

export interface SiteSources {
  privacy: string;
  terms: string;
  /** The address `{{feedback}}` stands for in the privacy notice. */
  feedback: string;
  /** The blog's files, by file name. */
  posts: readonly { file: string; text: string }[];
}

interface Post {
  date: string;
  slug: string;
  title: string;
  summary: string;
  html: string;
}

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Markdown to HTML, refusing what the policy would block: an inline script or style (deploy/csp.yml). */
function render(markdown: string): string {
  const html = marked.parse(markdown, { async: false });
  if (/<script|<style|\sstyle\s*=|\son[a-z]+\s*=/i.test(html)) throw new Error("A page of the site would hold an inline script or style.");
  return html;
}

/** "2026-12-19" as the site writes it: 19 December 2026. */
export const longDate = (date: string): string =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** A post from its file: the date and the address from the name, the title from its first line (`# …`), the summary its first paragraph. */
export function readPost(file: string, text: string): Post {
  const name = POST_FILE.exec(file);
  if (!name) throw new Error(`A post's file is named <date>-<slug>.md: ${file}`);
  const heading = /^# (.+)\n/.exec(text);
  if (!heading) throw new Error(`A post opens with its title, "# …": ${file}`);
  const body = text.slice(heading[0].length).trim();
  const first = body.split(/\n\s*\n/)[0] ?? "";
  return { date: name[1]!, slug: name[2]!, title: heading[1]!.trim(), summary: render(first).replace(/<[^>]+>/g, "").trim(), html: render(body) };
}

/** Every page, by its path in the build (`privacy/index.html`, `blog/<slug>/index.html`…). */
export function sitePages(shell: string, sources: SiteSources): Map<string, string> {
  if (!shell.includes(MARK)) throw new Error(`site/page.html has no ${MARK} for the page's text.`);
  const page = (path: string, title: string, inside: string, description?: string): [string, string] => [
    path,
    withSearchTags(shell.replace(TITLE, () => `<title>Tinkashi: ${escape(title)}</title>`).replace(MARK, () => inside), path, description),
  ];

  const posts = sources.posts.map(({ file, text }) => readPost(file, text)).sort((a, b) => b.date.localeCompare(a.date));
  const time = (date: string) => `<time datetime="${date}">${longDate(date)}</time>`;
  const list = posts
    .map((p) => `<li><a href="/blog/${p.slug}/">${time(p.date)}<span class="t">${escape(p.title)}</span><span class="d">${escape(p.summary)}</span></a></li>`)
    .join("");

  const pages = new Map<string, string>([
    page("privacy/index.html", "Privacy notice", `<h1>Privacy notice</h1>\n${render(sources.privacy.replaceAll("{{feedback}}", sources.feedback))}`),
    page("terms/index.html", "Terms", `<h1>Terms</h1>\n${render(sources.terms)}`),
    page("blog/index.html", "Blog", `<h1>Blog</h1>\n<p class="site-sub">What changes in Tinkashi, and why.</p>\n<ol class="site-posts">${list}</ol>`, "What changes in Tinkashi, and why."),
  ]);
  for (const p of posts) {
    pages.set(...page(`blog/${p.slug}/index.html`, p.title, `<p class="site-crumb"><a href="/blog/">Blog</a> · ${time(p.date)}</p>\n<h1>${escape(p.title)}</h1>\n${p.html}`, p.summary));
  }
  return pages;
}

/** The guide as pages: the built page that holds the whole guide (guide/index.html after Vite, its images already
 *  files of the build) becomes an index and one page for each section at /guide/, a sidebar of the sections in
 *  groups beside each, and a page of numbered steps at /get-started/, its cards leading to those same pages
 *  (2026-12-19, the canvas's "Site" page). Pure: the plugin reads the built page and writes what this returns. */
import { SUPPORT_URL } from "../lib/support";
import { withSearchTags } from "../site/search";
import { GUIDE_BLURBS, GUIDE_GROUPS, type GuideSection } from "./sections";

const MAIN = /(<main class="guide-text">)([\s\S]*?)(<\/main>)/;
const TITLE = /<title>([^<]*)<\/title>/;
const BODY = /<body class="guide">/;
const HEADING = /<h2 id="([^"]+)"><span class="t">([\s\S]*?)<\/span><\/h2>/;
const APP_URL = "https://app.tinkashi.com/";
/** The site's home: in full, the guide being served on the app's address too, where `/` is the app. */
const HOME_URL = "https://tinkashi.com/";
/** The name's mark: Ink's face, smiling with its eyes shut (the head of src/ink/parts.tsx, eyes "happy", drawn once). */
const INK_FACE = `<svg aria-hidden="true" width="28" height="28" viewBox="14 6 92 80"><g><g><g><path d="M31 46 C30 36 34 27.5 37.7 21.7 Q40 20.4 42.3 21.7 C46 27.5 50 36 49 46 Z" fill="#f6efe8" transform="rotate(-22 40 34) translate(40 46) scale(1.17) translate(-40 -46)"></path><path d="M71 46 C70 36 74 27.5 77.7 21.7 Q80 20.4 82.3 21.7 C86 27.5 90 36 89 46 Z" fill="#f6efe8" transform="rotate(22 80 34) translate(80 46) scale(1.17) translate(-80 -46)"></path><path d="M35.5 44 C35 37 36.9 31.3 38.6 27 Q40 26.1 41.4 27 C43.1 31.3 45 37 44.5 44 Z" fill="#f3b5c2" transform="rotate(-22 40 34) translate(40 46) scale(1.17) translate(-40 -46)"></path><path d="M75.5 44 C75 37 76.9 31.3 78.6 27 Q80 26.1 81.4 27 C83.1 31.3 85 37 84.5 44 Z" fill="#f3b5c2" transform="rotate(22 80 34) translate(80 46) scale(1.17) translate(-80 -46)"></path></g><circle cx="60" cy="52" r="30" fill="#f6efe8"></circle><path d="M60 24 C63 28 67 32 67 36 C67 40 64 42 60 42 C56 42 53 40 53 36 C53 32 57 28 60 24 Z" fill="#2b2a45"></path><path d="M41 53 Q48 47 55 53 M65 53 Q72 47 79 53" fill="none" stroke="#2b2a45" stroke-width="3" stroke-linecap="round"></path><circle cx="37" cy="63" r="5.5" fill="#f08c9a" opacity="0.6"></circle><circle cx="83" cy="63" r="5.5" fill="#f08c9a" opacity="0.6"></circle><ellipse cx="60" cy="63" rx="2.6" ry="2.2" fill="#f08c9a"></ellipse><path d="M55 68 Q60 72 65 68" fill="none" stroke="#2b2a45" stroke-width="1.4" stroke-linecap="round"></path></g></g></svg>`;

/** The heart beside Donate, in Ink's pink; the same in site/index.html and site/page.html. */
const HEART = `<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#f08c9a" stroke-width="1.6" stroke-linejoin="round"><path d="M8 13.8 2.5 8.4a3.4 3.4 0 0 1 4.8-4.8L8 4.3l.7-.7a3.4 3.4 0 0 1 4.8 4.8Z"></path></svg>`;

/** The guide's two ways in: its index and sections, and the steps of Get started. */
type Kind = "guide" | "start";
const START_PATH = "/get-started/";
const GUIDE_PATH = "/guide/";

interface Section {
  id: string;
  title: string;
  html: string;
}

/** The guide's address for a section. */
export const sectionPath = (id: string): string => `${GUIDE_PATH}${id}/`;

/** Where an old link to a section of the one page (`/guide/#import`) now leads: that section's page, or nowhere. */
export const pageForHash = (hash: string, ids: readonly string[]): string | null => {
  const id = hash.replace(/^#/, "");
  return ids.includes(id) ? sectionPath(id) : null;
};

/** The text of a title, without its tags. */
const plain = (html: string): string => html.replace(/<[^>]+>/g, "");

/** A link to a section of the one page (`#id`) becomes a link to that section's page. */
const toPages = (html: string, ids: ReadonlySet<string>): string =>
  html.replace(/href="#([^"]+)"/g, (whole, id: string) => (ids.has(id) ? `href="${sectionPath(id)}"` : whole));

/** The opening (everything before the first section) and each section, from the inside of the page's main. */
function split(main: string): { opening: string; sections: Section[] } {
  const at = main.search(/<h2 id="/);
  if (at < 0) throw new Error("The guide's page holds no section.");
  const chunks = main.slice(at).split(/(?=<h2 id=")/);
  const sections = chunks.map((html) => {
    const found = HEADING.exec(html);
    if (!found) throw new Error(`A section of the guide has no heading of the expected shape: ${html.slice(0, 80)}`);
    return { id: found[1]!, title: found[2]!, html };
  });
  return { opening: main.slice(0, at), sections };
}

const groupOf = (id: string) => GUIDE_GROUPS.find((group) => (group.ids as readonly string[]).includes(id));

/** The bar at the top of every page: the name (to the site's home), Get started, the guide, the blog, the community (a section of the guide), Donate, and the app. */
function siteBar(kind: Kind, current: string | null): string {
  const community = current === "community";
  const link = (href: string, label: string, here: boolean) => `<a href="${href}"${here ? ' aria-current="page"' : ""}>${label}</a>`;
  return (
    `<header class="site-bar"><a class="site-name" href="${HOME_URL}">${INK_FACE}Tinkashi</a>` +
    `<nav aria-label="Site">${link(START_PATH, "Get started", kind === "start")}${link(GUIDE_PATH, "Guide", kind === "guide" && !community)}<a href="/blog/">Blog</a>${link(sectionPath("community"), "Community", community)}` +
    `<a class="site-donate" href="${SUPPORT_URL}">${HEART}Donate</a><a class="site-open" href="${APP_URL}">Open Tinkashi</a></nav></header>\n`
  );
}

/** The sidebar: the index, then each group and its sections, the page being read marked. */
function sidebar(sections: readonly Section[], current: string | null): string {
  const titles = new Map(sections.map((s) => [s.id, plain(s.title)]));
  const item = (href: string, label: string, here: boolean) => `<li><a href="${href}"${here ? ' aria-current="page"' : ""}>${label}</a></li>`;
  const groups = GUIDE_GROUPS.map(
    (group) =>
      `<li><span class="guide-nav-group">${group.title}</span><ol>${group.ids.map((id) => item(sectionPath(id), titles.get(id) ?? id, id === current)).join("")}</ol></li>`,
  );
  return `<nav class="guide-nav" aria-label="Guide"><ol>${item(GUIDE_PATH, "Overview", current === null)}${groups.join("")}</ol></nav>\n`;
}

/** Above a section: where it sits in the guide. */
const crumb = (id: string) => `<p class="guide-crumb"><a href="${GUIDE_PATH}">Guide</a> / ${groupOf(id)?.title ?? ""}</p>\n`;

/** Under a section: the section before and the one after, by their titles. */
function pager(sections: readonly Section[], at: number): string {
  const link = (section: Section | undefined, rel: "prev" | "next") =>
    section
      ? `<a rel="${rel}" href="${sectionPath(section.id)}"><span class="k">${rel === "prev" ? "← Previous" : "Next →"}</span><span class="t">${section.title}</span></a>`
      : "<span></span>";
  return `<nav class="guide-pager" aria-label="Pages">${link(sections[at - 1], "prev")}${link(sections[at + 1], "next")}</nav>\n`;
}

/** Get started: where to start, the two ways in, and the rest, a card a section leading to its page of the guide. */
function steps(sections: readonly Section[]): string {
  const titles = new Map(sections.map((s) => [s.id, s.title]));
  const card = (id: GuideSection) =>
    `<a class="guide-card" href="${sectionPath(id)}"><span class="t">${titles.get(id) ?? id}</span><span class="d">${GUIDE_BLURBS[id]}</span></a>`;
  const step = (n: number, label: string, ids: readonly GuideSection[]) =>
    `<li><span class="n" aria-hidden="true">${n}</span><div><p class="guide-step-label">${label}</p><div class="guide-cards guide-cards-${Math.min(ids.length, 2)}">${ids.map(card).join("")}</div></div></li>`;
  const first: readonly GuideSection[] = ["start", "from-plot", "from-scenes", "thanks"];
  const rest = GUIDE_GROUPS.flatMap((group) => group.ids).filter((id) => !first.includes(id));
  return (
    `<h1>Get started with Tinkashi</h1>\n<p>Tinkashi helps you plan your novel, and Ink, the AI that lives in it, writes its scenes under your direction. Begin here, then go wherever your book takes you.</p>\n` +
    `<ol class="guide-steps">${step(1, "Start here", ["start"])}${step(2, "Pick the one that fits, or do both", ["from-plot", "from-scenes"])}${step(3, "Go further", rest)}</ol>\n`
  );
}

/** Every page of the guide, by its path in the build: `guide/index.html`, `guide/<id>/index.html`, and `get-started/index.html`. */
export function guidePages(built: string): Map<string, string> {
  const main = MAIN.exec(built);
  if (!main) throw new Error('The guide\'s page has no <main class="guide-text">.');
  const title = TITLE.exec(built)?.[1] ?? "Guide";
  const { opening, sections } = split(main[2]!);
  const ids = new Set(sections.map((s) => s.id));
  const page = (kind: Kind, path: string, inside: string, pageTitle: string, current: string | null, description: string) =>
    withSearchTags(built, path, description)
      .replace(BODY, () => `<body class="guide guide-${kind === "guide" ? "sidebar" : "steps"}${current === null ? " guide-index" : ""}">`)
      .replace(
        MAIN,
        (_, open: string, __, close: string) =>
          `${siteBar(kind, current)}${kind === "guide" ? sidebar(sections, current) : ""}${open}${toPages(inside, ids)}${close}`,
      )
      .replace(TITLE, () => `<title>${pageTitle}</title>`);

  const pages = new Map<string, string>();
  const add = (kind: Kind, path: string, inside: string, pageTitle: string, current: string | null, description: string) =>
    pages.set(path, page(kind, path, inside, pageTitle, current, description));
  add("guide", "guide/index.html", opening, title, null, "How to write a novel with Tinkashi and Ink, its AI companion.");
  sections.forEach((section, at) => {
    const inside = crumb(section.id) + section.html + pager(sections, at);
    add("guide", `guide/${section.id}/index.html`, inside, `${title}: ${plain(section.title)}`, section.id, GUIDE_BLURBS[section.id as GuideSection] ?? "");
  });
  add("start", "get-started/index.html", steps(sections), "Tinkashi: Get started", null, "Your first book in Tinkashi, and the two ways into it.");
  return pages;
}

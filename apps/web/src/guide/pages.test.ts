import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SUPPORT_URL } from "../lib/support";
import { guidePages, pageForHash, sectionPath } from "./pages";
import { renderGuide } from "./render";
import { GUIDE_BLURBS, GUIDE_GROUPS, GUIDE_SECTIONS } from "./sections";

const source = readFileSync(new URL("../../guide/guide.md", import.meta.url), "utf8");
const shell = (inside: string) =>
  `<html><head><title>Tinkashi Guide</title></head><body class="guide"><main class="guide-text">${inside}</main><script src="/assets/g.js"></script></body></html>`;
const pages = guidePages(shell(renderGuide(source)));
const page = (id: string) => pages.get(`guide/${id}/index.html`)!;
const index = (folder: string) => pages.get(`${folder}/index.html`)!;
const hrefs = (html: string) => [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
const part = (html: string, re: RegExp) => re.exec(html)![0];
const sidebarOf = (html: string) => part(html, /<nav class="guide-nav"[\s\S]*?<\/nav>/);
const pagerOf = (html: string) => part(html, /<nav class="guide-pager"[\s\S]*?<\/nav>/);
const ids = GUIDE_SECTIONS.map((id) => `/guide/${id}/`);

describe("the guide cut into pages, and Get started", () => {
  it("makes the guide's index, a page for each section, and Get started", () => {
    expect([...pages.keys()]).toEqual(["guide/index.html", ...GUIDE_SECTIONS.map((id) => `guide/${id}/index.html`), "get-started/index.html"]);
    expect(sectionPath("import")).toBe("/guide/import/");
  });

  it("groups every section once, in the guide's order", () => {
    expect(GUIDE_GROUPS.flatMap((group) => group.ids)).toEqual([...GUIDE_SECTIONS]);
  });

  it("puts each section on its page alone, under where it sits in the guide, its title in the page's title", () => {
    for (const id of GUIDE_SECTIONS) {
      expect([...page(id).matchAll(/<h2 id="([^"]+)">/g)].map((m) => m[1])).toEqual([id]);
      expect(page(id)).not.toContain("<strong>A place to write in.</strong>");
    }
    expect(page("import")).toContain("<title>Tinkashi Guide: Importing a book</title>");
    expect(page("ask")).toContain('<p class="guide-crumb"><a href="/guide/">Guide</a> / Working with Ink</p>');
    expect(page("start")).toContain('<script src="/assets/g.js"></script>');
  });

  it("tops every page with the bar: the name alone leading to the site's home, Get started, the guide, the blog, the community, Donate and the app, the one being read marked", () => {
    for (const [path, html] of pages) {
      const bar = part(html, /<header class="site-bar">[\s\S]*?<\/header>/);
      expect(hrefs(bar)).toEqual(["https://tinkashi.com/", "/get-started/", "/guide/", "/blog/", "/guide/community/", SUPPORT_URL, "https://app.tinkashi.com/"]);
      expect(/<a class="site-name"[^>]*>[\s\S]*?<\/svg>([^<]*)<\/a>/.exec(bar)![1]).toBe("Tinkashi");
      expect(bar).toMatch(/<a class="site-donate" href="[^"]+"><svg aria-hidden="true"[\s\S]*?<\/svg>Donate<\/a>/);
      const here = path.startsWith("get-started/") ? "/get-started/" : path === "guide/community/index.html" ? "/guide/community/" : "/guide/";
      expect(bar.match(/aria-current/g)).toHaveLength(1);
      expect(bar).toContain(`<a href="${here}" aria-current="page">`);
    }
  });

  it("gives every page of the guide a sidebar of the index and the sections in their groups, the page being read marked", () => {
    for (const [path, html] of pages) {
      if (!path.startsWith("guide/")) {
        expect(html).not.toContain('class="guide-nav"');
        continue;
      }
      const nav = sidebarOf(html);
      expect(hrefs(nav)).toEqual(["/guide/", ...ids]);
      expect([...nav.matchAll(/<span class="guide-nav-group">([^<]+)</g)].map((m) => m[1])).toEqual(GUIDE_GROUPS.map((g) => g.title));
      expect(nav.match(/aria-current="page"/g)).toHaveLength(1);
      expect(/<a href="([^"]+)" aria-current="page"/.exec(nav)![1]).toBe(`/${path.replace("index.html", "")}`);
    }
    expect(sidebarOf(page("import"))).toContain('<a href="/guide/import/" aria-current="page">Importing a book</a>');
  });

  it("keeps the opening and the contents on the guide's index, each entry a link to its page, and no section", () => {
    expect(index("guide")).toContain("<strong>A place to write in.</strong>");
    expect(index("guide")).not.toContain("<h2");
    expect(hrefs(part(index("guide"), /<nav class="contents"[\s\S]*?<\/nav>/))).toEqual(ids);
  });

  it("makes Get started three steps: where to start, the two ways in, and the rest but the thanks, a card a section leading to its page of the guide", () => {
    const html = index("get-started");
    expect(html).toContain("<title>Tinkashi: Get started</title>");
    expect(html).toContain("<h1>Get started with Tinkashi</h1>");
    const steps = [...part(html, /<ol class="guide-steps">[\s\S]*?<\/ol>\n/).matchAll(/<p class="guide-step-label">([^<]+)<\/p>([\s\S]*?)<\/li>/g)];
    expect(steps.map((s) => s[1])).toEqual(["Start here", "Pick the one that fits, or do both", "Go further"]);
    expect(steps.map((s) => hrefs(s[2]!))).toEqual([
      ["/guide/start/"],
      ["/guide/from-plot/", "/guide/from-scenes/"],
      ["ask", "review", "shape", "export", "import", "model", "room", "know", "community", "self-host"].map((id) => `/guide/${id}/`),
    ]);
    expect(html).toContain(`<span class="d">${GUIDE_BLURBS.review}</span>`);
    expect(html).not.toContain("<strong>A place to write in.</strong>");
  });

  it("links each section to the one before and the one after, the first and the last to one only", () => {
    expect(pagerOf(page("import"))).toContain(
      '<a rel="prev" href="/guide/export/"><span class="k">← Previous</span><span class="t">Exporting your book</span></a>',
    );
    expect(pagerOf(page("import"))).toContain('<a rel="next" href="/guide/model/">');
    expect(pagerOf(page("start"))).not.toContain('rel="prev"');
    expect(pagerOf(page("thanks"))).not.toContain('rel="next"');
  });

  it("turns a link to a section of the one page into that section's page, and leaves no link to #", () => {
    expect(page("start")).toContain('href="/guide/from-plot/"');
    for (const html of pages.values()) expect(html).not.toMatch(/href="#/);
  });

  it("refuses a page with no main to cut, or with no section in it", () => {
    expect(() => guidePages("<html></html>")).toThrow(/main/);
    expect(() => guidePages(shell("<p>no sections</p>"))).toThrow(/no section/);
  });

  it("sends an old link to a section of the one page to that section's page, and nothing else", () => {
    expect(pageForHash("#import", GUIDE_SECTIONS)).toBe("/guide/import/");
    expect(pageForHash("#nowhere", GUIDE_SECTIONS)).toBeNull();
    expect(pageForHash("", GUIDE_SECTIONS)).toBeNull();
  });
});

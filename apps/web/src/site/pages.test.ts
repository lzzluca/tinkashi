import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FEEDBACK_EMAIL } from "../lib/feedback";
import { longDate, readPost, sitePages } from "./pages";

const web = join(import.meta.dirname, "../..");
const shell = "<html><head><title>Tinkashi</title></head><body><main class=\"site-text\"><!--page--></main></body></html>";
const real = {
  privacy: readFileSync(join(web, "src/legal/privacy.md"), "utf8"),
  terms: readFileSync(join(web, "src/legal/terms.md"), "utf8"),
  feedback: FEEDBACK_EMAIL,
  posts: readdirSync(join(web, "blog")).map((file) => ({ file, text: readFileSync(join(web, "blog", file), "utf8") })),
};
const post = (file: string, title: string, body = "First paragraph.\n\nSecond.") => ({ file, text: `# ${title}\n\n${body}\n` });

describe("the site's pages from markdown", () => {
  it("makes the privacy notice and the terms from the one copy the app links to, the feedback address in place", () => {
    const pages = sitePages(shell, real);
    const privacy = pages.get("privacy/index.html")!;
    expect(privacy).toContain("<title>Tinkashi: Privacy notice</title>");
    expect(privacy).toContain("<h1>Privacy notice</h1>");
    expect(privacy).toContain(`<a href="mailto:${FEEDBACK_EMAIL}">${FEEDBACK_EMAIL}</a>`);
    expect(privacy).not.toContain("{{feedback}}");
    expect(pages.get("terms/index.html")).toContain("<h1>Terms</h1>");
    expect(pages.get("terms/index.html")).toContain("Dutch law applies");
  });

  it("lists the posts newest first, each with its date, title and first paragraph, and gives each its page", () => {
    const pages = sitePages(shell, { ...real, posts: [post("2026-12-19-opens.md", "It opens"), post("2027-02-01-later.md", "Later on", "Then **more**.")] });
    const list = /<ol class="site-posts">([\s\S]*?)<\/ol>/.exec(pages.get("blog/index.html")!)![1]!;
    expect([...list.matchAll(/href="([^"]+)"/g)].map((m) => m[1])).toEqual(["/blog/later/", "/blog/opens/"]);
    expect(list).toContain('<time datetime="2027-02-01">1 February 2027</time><span class="t">Later on</span><span class="d">Then more.</span>');
    const opens = pages.get("blog/opens/index.html")!;
    expect(opens).toContain("<title>Tinkashi: It opens</title>");
    expect(opens).toContain('<p class="site-crumb"><a href="/blog/">Blog</a> · <time datetime="2026-12-19">19 December 2026</time></p>\n<h1>It opens</h1>');
    expect(opens).toContain("<p>Second.</p>");
  });

  it("has a page for every post of blog/", () => {
    const pages = sitePages(shell, real);
    for (const { file } of real.posts) expect(pages.has(`blog/${readPost(file, real.posts.find((p) => p.file === file)!.text).slug}/index.html`)).toBe(true);
    expect(real.posts.length).toBeGreaterThan(0);
  });

  it("refuses a post misnamed or with no title, a shell with no mark, and any inline script or style", () => {
    expect(() => readPost("opens.md", "# T\n\nx")).toThrow(/date/);
    expect(() => readPost("2026-12-19-opens.md", "no title")).toThrow(/title/);
    expect(() => sitePages("<html></html>", real)).toThrow(/<!--page-->/);
    expect(() => readPost("2026-12-19-x.md", '# T\n\n<p style="color:red">x</p>')).toThrow(/inline/);
    expect(() => readPost("2026-12-19-x.md", "# T\n\n<script>alert(1)</script>")).toThrow(/inline/);
  });

  it("writes a date as the site does", () => {
    expect(longDate("2026-12-19")).toBe("19 December 2026");
  });

  it("dresses its pages in the home's own bar and foot", () => {
    const home = readFileSync(join(web, "site/index.html"), "utf8");
    const page = readFileSync(join(web, "site/page.html"), "utf8");
    for (const part of [/<header class="site-bar">[\s\S]*?<\/header>/, /<footer class="site-foot">[\s\S]*?<\/footer>/]) {
      expect(part.exec(page)![0]).toBe(part.exec(home)![0]);
    }
  });
});

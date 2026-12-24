import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { build } from "vite";
import { GUIDE_SECTIONS } from "./sections";
import { SUPPORT_URL } from "../lib/support";

const CANONICAL = /<link rel="canonical" href="([^"]+)" \/?>/g;

const root = fileURLToPath(new URL("../..", import.meta.url));
let out: string;

beforeAll(async () => {
  out = mkdtempSync(join(tmpdir(), "guide-build-"));
  await build({ root, logLevel: "silent", build: { outDir: out, emptyOutDir: true } });
}, 180_000);
afterAll(() => rmSync(out, { recursive: true, force: true }));

/** Every page of the guide as built: the index, a page a section, then Get started. */
const guideHtml = () =>
  ["guide/index.html", ...GUIDE_SECTIONS.map((id) => `guide/${id}/index.html`), "get-started/index.html"]
    .map((file) => readFileSync(join(out, file), "utf8"))
    .join("\n");

describe("the web build: the app, the guide as a page a section, and the site's home", () => {
  it("emits the guide's index and a page for each section beside the app's page, the text in them", () => {
    expect(existsSync(join(out, "index.html"))).toBe(true);
    for (const id of GUIDE_SECTIONS) expect(readFileSync(join(out, `guide/${id}/index.html`), "utf8")).toContain(`<h2 id="${id}">`);
    expect(readFileSync(join(out, "get-started/index.html"), "utf8")).toContain("<h1>Get started with Tinkashi</h1>");
    const html = guideHtml();
    expect(html).toContain('<em class="say">');
    expect(html).not.toContain("<!--guide-->");
  });

  it("emits the site's home: Ink's place on the headline, the app and the guide linked, its pictures and its trailer files of the build, nothing inline", () => {
    const html = readFileSync(join(out, "site/index.html"), "utf8");
    expect(html).toContain('<span class="site-perch">cosy<span class="site-ink" aria-hidden="true"></span></span>');
    expect(html).toContain('<a class="primary" href="https://app.tinkashi.com/">Start writing</a>');
    expect(html).toContain('<a href="/guide/">Take a look around</a>');
    expect(html).not.toMatch(/<style|\sstyle\s*=/i);
    const images = [...html.matchAll(/<img class="[^"]*" src="([^"]+)"|<img src="([^"]+)"/g)].map((m) => m[1] ?? m[2]!);
    expect(images).toHaveLength(3);
    for (const src of images) expect(existsSync(join(out, src))).toBe(true);
    const trailer = /<video\b[^>]*>/.exec(html)?.[0] ?? "";
    for (const [name, kind] of [["src", "mp4"], ["poster", "webp"]] as const) {
      const url = new RegExp(`\\s${name}="(/assets/[^"]+\\.${kind})"`).exec(trailer)?.[1];
      expect(url, name).toBeDefined();
      expect(existsSync(join(out, url!))).toBe(true);
    }
    for (const [, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
      expect(attrs).toMatch(/\ssrc="\/assets\/[^"]+\.js"/);
      expect(body!.trim()).toBe("");
    }
  });

  it("tells a search engine which address counts, the site's, on every page of the guide and the site, and lists them all in the sitemap", () => {
    const locs = [...readFileSync(join(out, "sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!);
    expect(locs).toEqual(expect.arrayContaining(["https://tinkashi.com/", "https://tinkashi.com/get-started/", "https://tinkashi.com/guide/ask/", "https://tinkashi.com/privacy/", "https://tinkashi.com/blog/"]));
    for (const loc of locs) {
      const path = loc.replace("https://tinkashi.com/", "");
      const html = readFileSync(join(out, path === "" ? "site" : path, "index.html"), "utf8");
      expect([...html.matchAll(CANONICAL)].map((m) => m[1]), loc).toEqual([loc]);
    }
    expect(readFileSync(join(out, "robots.txt"), "utf8")).toContain("Sitemap: https://tinkashi.com/sitemap.xml");
    expect(readFileSync(join(out, "index.html"), "utf8")).not.toMatch(/canonical/);
  });

  it("emits the site's pages from markdown, privacy, terms and blog, in the shell's styles, and not the shell itself", () => {
    expect(existsSync(join(out, "site/page.html"))).toBe(false);
    for (const path of ["privacy/index.html", "terms/index.html", "blog/index.html"]) {
      const html = readFileSync(join(out, path), "utf8");
      expect(html).toContain('<main class="site-text"><h1>');
      expect(html).not.toMatch(/<style|\sstyle\s*=|<!--page-->/i);
      const sheets = [...html.matchAll(/<link rel="stylesheet"[^>]*href="([^"]+)"/g)].map((m) => m[1]!);
      expect(sheets.length).toBeGreaterThan(0);
      for (const sheet of sheets) expect(existsSync(join(out, sheet))).toBe(true);
    }
  });

  it("shows every screenshot of guide/shots once, each a file of the build with a text for who cannot see it", () => {
    const html = guideHtml();
    const images = [...html.matchAll(/<img src="([^"]+)" alt="([^"]*)"/g)];
    expect(images.length).toBe(readdirSync(join(root, "guide/shots")).length);
    for (const [, src, alt] of images) {
      expect(src).toMatch(/^\/assets\/.+\.webp$/);
      expect(existsSync(join(out, src!))).toBe(true);
      expect(alt!.length).toBeGreaterThan(20);
    }
  });

  it("opens the guide's index with the demo, a file of the build that plays when asked to, and has it on no other page", () => {
    const index = readFileSync(join(out, "guide/index.html"), "utf8");
    const demo = /<video\b[^>]*>/.exec(index)?.[0] ?? "";
    for (const [name, kind] of [["src", "mp4"], ["poster", "webp"]] as const) {
      const url = new RegExp(`\\s${name}="(/assets/[^"]+\\.${kind})"`).exec(demo)?.[1];
      expect(url, name).toBeDefined();
      expect(existsSync(join(out, url!))).toBe(true);
    }
    expect(demo).toMatch(/\scontrols\b/);
    expect(demo).not.toMatch(/\sautoplay\b/);
    expect(demo).toMatch(/\saria-label="[^"]{20,}"/);
    expect(index.indexOf("<video")).toBeLessThan(index.indexOf("<img src"));
    expect(guideHtml().match(/<video/g)).toHaveLength(1);
  });

  it("loads its script and its styles from files of the same origin, nothing inline", () => {
    const html = guideHtml();
    expect(html).not.toMatch(/<style|\sstyle\s*=/i);
    const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
    expect(scripts.length).toBeGreaterThan(0);
    for (const [, attrs, body] of scripts) {
      expect(attrs).toMatch(/\ssrc="\/assets\/[^"]+\.js"/);
      expect(body!.trim()).toBe("");
    }
    // These addresses are links to follow, not files the page loads: the feedback mail, the author's page, the
    // page to support the app (issue #360), the ones its Thanks names (issue #431), the app, the site's home and the places to suggest a feature and to ask a question, the public repository and how to contribute, and no other.
    const AUTHOR = "https://www.linkedin.com/in/lzzluca/";
    const IDEAS = "https://github.com/lzzluca/tinkashi/discussions/categories/ideas";
    const QUESTIONS = "https://github.com/lzzluca/tinkashi/discussions/categories/q-a";
    const CONTRIBUTE = ["https://github.com/lzzluca/tinkashi", "https://github.com/lzzluca/tinkashi/blob/main/CONTRIBUTING.md"];
    const THANKS = [
      "https://github.com/thinkdifferent/writing-adviser",
      "https://bigsoundbank.com/fireplace-3-s2855.html",
      "https://bigsoundbank.com/awakening-birds-s0222.html",
      "https://bigsoundbank.com/gulls-on-the-harbor-s2573.html",
      "https://pixabay.com/sound-effects/nature-soft-rain-on-window-glass-422406/",
      "https://freesound.org/people/Falcet/sounds/439368/",
      "https://freesound.org/people/TRP/sounds/575286/",
      "https://pixabay.com/sound-effects/film-special-effects-christmas-intro-176007/",
    ];
    // Host it yourself (issue #573): Docker, the two files of selfhost/, the instance it starts, a reverse proxy.
    const SELF_HOST = [
      "https://docs.docker.com/get-started/get-docker/",
      "https://raw.githubusercontent.com/lzzluca/tinkashi/main/selfhost/compose.yml",
      "https://raw.githubusercontent.com/lzzluca/tinkashi/main/selfhost/env.example",
      "http://localhost:8080",
      "https://caddyserver.com/",
      "https://github.com/lzzluca/tinkashi/blob/main/SECURITY.md",
    ];
    const urls = [...html.replace(CANONICAL, "").matchAll(/\s(?:src|href)="([^"]+)"/g)]
      .map((m) => m[1]!)
      .filter((u) => !u.startsWith("mailto:") && u !== AUTHOR && u !== SUPPORT_URL && u !== "https://app.tinkashi.com/" && u !== "https://tinkashi.com/" && u !== IDEAS && u !== QUESTIONS && !CONTRIBUTE.includes(u) && !THANKS.includes(u) && !SELF_HOST.includes(u));
    for (const url of CONTRIBUTE) expect(html).toContain(`<a href="${url}">`);
    for (const url of THANKS) expect(html).toContain(`<a href="${url}">`);
    expect(html).toContain(`<a href="${AUTHOR}">`);
    expect(html).toContain(`<a href="${IDEAS}">what you would like</a>`);
    expect(html).toContain(`<a href="${QUESTIONS}">Q&amp;A</a>`);
    expect(html).toContain(`<a href="${SUPPORT_URL}">`);
    expect(urls.some((u) => u.endsWith(".css"))).toBe(true);
    // A link to a page of the guide loads nothing either, but it must lead to a page of the build.
    for (const url of urls) {
      expect(url).toMatch(/^\/(assets|guide|get-started|blog)\//);
      expect(existsSync(join(out, url.endsWith("/") ? `${url}index.html` : url))).toBe(true);
    }
  });
});

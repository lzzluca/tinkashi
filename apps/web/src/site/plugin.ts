/** The site's pages from markdown at build and on the dev server (pages.ts): the build makes site/page.html into a
 *  shell with its stylesheets, and each page is that shell with its text; the shell itself is not served. The build also
 *  writes robots.txt and the sitemap (search.ts). */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin, ResolvedConfig } from "vite";
import { FEEDBACK_EMAIL } from "../lib/feedback";
import { GUIDE_SECTIONS } from "../guide/sections";
import { sitePages, type SiteSources } from "./pages";
import { ROBOTS, sitemap } from "./search";

const SHELL = fileURLToPath(new URL("../../site/page.html", import.meta.url));
const LEGAL = fileURLToPath(new URL("../legal/", import.meta.url));
const BLOG = fileURLToPath(new URL("../../blog/", import.meta.url));
/** A path the dev server answers with one of these pages. */
const SITE_PATH = /^\/(privacy|terms|blog)\/(?:([a-z0-9-]+)\/)?(?:index\.html)?$/;

const read = (): SiteSources => ({
  privacy: readFileSync(join(LEGAL, "privacy.md"), "utf8"),
  terms: readFileSync(join(LEGAL, "terms.md"), "utf8"),
  feedback: FEEDBACK_EMAIL,
  posts: readdirSync(BLOG)
    .filter((file) => file.endsWith(".md"))
    .map((file) => ({ file, text: readFileSync(join(BLOG, file), "utf8") })),
});

export function siteMarkdownPages(): Plugin {
  let config: ResolvedConfig;
  return {
    name: "site-markdown-pages",
    configResolved(resolved) {
      config = resolved;
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const found = SITE_PATH.exec((req.url ?? "").split("?")[0]!);
        if (!found) return next();
        const path = found[2] ? `${found[1]}/${found[2]}/index.html` : `${found[1]}/index.html`;
        server
          .transformIndexHtml("/site/page.html", readFileSync(SHELL, "utf8"))
          .then((shell) => {
            const page = sitePages(shell, read()).get(path);
            if (!page) return next();
            res.setHeader("Content-Type", "text/html");
            res.end(page);
          })
          .catch(next);
      });
    },
    closeBundle() {
      if (config.command !== "build") return;
      const out = resolve(config.root, config.build.outDir);
      const shell = join(out, "site/page.html");
      const pages = sitePages(readFileSync(shell, "utf8"), read());
      for (const [path, html] of pages) {
        mkdirSync(dirname(join(out, path)), { recursive: true });
        writeFileSync(join(out, path), html);
      }
      rmSync(shell);
      const guide = ["get-started/index.html", "guide/index.html", ...GUIDE_SECTIONS.map((id) => `guide/${id}/index.html`)];
      writeFileSync(join(out, "robots.txt"), ROBOTS);
      writeFileSync(join(out, "sitemap.xml"), sitemap([...guide, ...pages.keys()]));
    },
  };
}

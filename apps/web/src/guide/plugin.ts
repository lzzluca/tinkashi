/** The guide's pages at build and on the dev server: guide/guide.md, rendered, takes the place of the mark in
 *  guide/index.html; then that page is cut into the index and one page a section (pages.ts). */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin, ResolvedConfig } from "vite";
import { guidePages } from "./pages";
import { renderGuide } from "./render";

const PAGE = fileURLToPath(new URL("../../guide/index.html", import.meta.url));
const SOURCE = fileURLToPath(new URL("../../guide/guide.md", import.meta.url));
const MARK = "<!--guide-->";
/** A path the dev server answers with a page of the guide: its index, a section's page, or Get started. */
const GUIDE_PATH = /^\/(guide|get-started)\/(?:([a-z][a-z0-9-]*)\/)?(?:index\.html)?$/;

export function guidePage(): Plugin {
  let config: ResolvedConfig;
  return {
    name: "guide-page",
    configResolved(resolved) {
      config = resolved;
    },
    configureServer(server) {
      server.watcher.add(SOURCE);
      server.watcher.on("change", (file) => {
        if (file === SOURCE) server.ws.send({ type: "full-reload" });
      });
      server.middlewares.use((req, res, next) => {
        const found = GUIDE_PATH.exec((req.url ?? "").split("?")[0]!);
        if (!found) return next();
        const path = found[2] ? `${found[1]}/${found[2]}/index.html` : `${found[1]}/index.html`;
        server
          .transformIndexHtml("/guide/index.html", readFileSync(PAGE, "utf8"))
          .then((html) => {
            const page = guidePages(html).get(path);
            if (!page) return next();
            res.setHeader("Content-Type", "text/html");
            res.end(page);
          })
          .catch(next);
      });
    },
    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        if (ctx.filename !== PAGE) return html;
        if (!html.includes(MARK)) throw new Error(`guide/index.html has no ${MARK} for the guide's text.`);
        return html.replace(MARK, () => renderGuide(readFileSync(SOURCE, "utf8")));
      },
    },
    closeBundle() {
      if (config.command !== "build") return;
      const out = resolve(config.root, config.build.outDir);
      const built = join(out, "guide/index.html");
      for (const [path, html] of guidePages(readFileSync(built, "utf8"))) {
        mkdirSync(dirname(join(out, path)), { recursive: true });
        writeFileSync(join(out, path), html);
      }
    },
  };
}

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import Fastify from "fastify";
import { afterAll, describe, expect, it } from "vitest";
import { registerWebPages, WEB_PAGE_HEADERS } from "./web-pages.js";

// Issue #573: a self-hosted instance has no Caddy; the API serves the built web as Caddy does.
const root = mkdtempSync(join(tmpdir(), "web-pages-"));
writeFileSync(join(root, "index.html"), "<!doctype html><title>app</title>");
mkdirSync(join(root, "assets"));
writeFileSync(join(root, "assets", "main-abc123.js"), "console.log(1)");
mkdirSync(join(root, "guide"));
writeFileSync(join(root, "guide", "index.html"), "<!doctype html><title>guide</title>");
afterAll(() => rmSync(root, { recursive: true, force: true }));

async function served() {
  const app = Fastify({ logger: false });
  app.get("/api/ping", async () => ({ ok: true }));
  await registerWebPages(app, root);
  return app;
}

describe("the built web, served by the API", () => {
  it("serves the app at the root and a section's page at its folder, each asked again at every visit, with the headers of every page", async () => {
    const app = await served();
    for (const [url, title] of [["/", "app"], ["/guide/", "guide"]] as const) {
      const res = await app.inject({ method: "GET", url });
      expect(res.statusCode).toBe(200);
      expect(res.body).toContain(`<title>${title}</title>`);
      expect(res.headers["cache-control"]).toBe("no-cache");
      for (const [name, value] of Object.entries(WEB_PAGE_HEADERS)) expect(res.headers[name.toLowerCase()]).toBe(value);
    }
    await app.close();
  });

  it("keeps an asset named by its hash for a year", async () => {
    const app = await served();
    const res = await app.inject({ method: "GET", url: "/assets/main-abc123.js" });
    expect(res.statusCode).toBe(200);
    expect(res.headers["cache-control"]).toBe("public, max-age=31536000, immutable");
    await app.close();
  });

  it("leaves the API's routes to the API, and answers 404 for a file that is not there", async () => {
    const app = await served();
    expect((await app.inject({ method: "GET", url: "/api/ping" })).json()).toEqual({ ok: true });
    expect((await app.inject({ method: "GET", url: "/nothing.html" })).statusCode).toBe(404);
    await app.close();
  });
});

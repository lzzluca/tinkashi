/** What a search engine reads: each page's own address on the site and its description, robots.txt and the sitemap.
 *  The same pages are served on the app's address and by self-hosted instances: the canonical link says which one counts. */
const SITE_URL = "https://tinkashi.com/";

/** The address of a page of the build: `guide/ask/index.html` is https://tinkashi.com/guide/ask/. */
const addressOf = (path: string): string => SITE_URL + path.replace(/index\.html$/, "");

const attribute = (text: string) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** The page with its canonical link, and its description if it has one, after its title. */
export const withSearchTags = (html: string, path: string, description?: string): string =>
  html.replace(
    /<\/title>/,
    (end) =>
      `${end}\n    <link rel="canonical" href="${addressOf(path)}" />` +
      (description ? `\n    <meta name="description" content="${attribute(description)}" />` : ""),
  );

export const ROBOTS = `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`;

/** The sitemap: the home, then every page given by its path in the build. */
export const sitemap = (paths: readonly string[]): string =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  ["", ...paths].map((path) => `  <url><loc>${addressOf(path)}</loc></url>\n`).join("") +
  `</urlset>\n`;

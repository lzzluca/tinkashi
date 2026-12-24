import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { guidePage } from "./src/guide/plugin";
import { siteMarkdownPages } from "./src/site/plugin";

export default defineConfig({
  plugins: [react(), tailwindcss(), guidePage(), siteMarkdownPages()],
  // The app, the guide (guide/index.html, its text from guide/guide.md, cut into a page a section at build), the site's
  // home (site/index.html), and the shell of the site's pages from markdown (site/page.html: privacy, terms, blog).
  build: { rollupOptions: { input: { main: "index.html", guide: "guide/index.html", site: "site/index.html", page: "site/page.html" } } },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
    },
  },
});

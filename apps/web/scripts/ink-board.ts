/** Writes the canvas boards "Ink, the matrix" and "Ink on the closed rail, at real size" from the app's own Ink components, so the canvas and the app never differ.
 *  Usage: INK_ROOT=<canvas project folder> pnpm --filter @ink/web ink:board */
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import InkMatrixPage from "../src/ink/InkMatrixPage";
import InkRailPage from "../src/ink/InkRailPage";
import InkOfferingPage from "../src/ink/InkOfferingPage";
import InkDeliveryPage from "../src/ink/InkDeliveryPage";

const root = process.env.INK_ROOT;
if (!root) throw new Error("INK_ROOT (the canvas project folder) is required");
const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, "../src/ink/ink.css"), "utf8");

/** Width and height are the board's in canvas.json. */
const BOARDS: ReadonlyArray<{ file: string; title: string; w: number; h: number; page: ComponentType }> = [
  { file: "Matrix.dc.html", title: "Ink, the matrix", w: 2320, h: 1800, page: InkMatrixPage },
  { file: "Rail.dc.html", title: "Ink on the closed rail, at real size", w: 1240, h: 560, page: InkRailPage },
  { file: "Offering.dc.html", title: "Offering: the note at three sizes", w: 1000, h: 760, page: InkOfferingPage },
  { file: "Delivery.dc.html", title: "Delivery: Offering as a one-shot", w: 1020, h: 700, page: InkDeliveryPage },
];

const board = (title: string, w: number, h: number, body: string) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
body{margin:0}
${css}
</style>
</helmet>
<div style="width: ${w}px; height: ${h}px; box-sizing: border-box; overflow: hidden; font-family: Inter, system-ui, sans-serif">
${body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${w},"height":${h}}}'>
class Component extends DCLogic {
  renderVals() {
    return {};
  }
}
</script>
</body>
</html>
`;

for (const b of BOARDS) {
  const html = board(b.title, b.w, b.h, renderToStaticMarkup(createElement(b.page)));
  writeFileSync(join(root, b.file), html);
  console.log("ok", b.file, html.length);
}

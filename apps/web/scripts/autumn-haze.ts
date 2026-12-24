/** Draws the haze of the Room's Autumn (#450) as an SVG, on stdout: `pnpm exec tsx scripts/autumn-haze.ts > haze.svg`.
 *  The scene shows it as one image, `src/ambience/room/autumn-haze.webp`, because thirty blurs that move are too heavy
 *  to draw live. That file is this SVG rasterised at its own size (2500 by 320) to WebP, quality 80; no tool for that is
 *  a dependency here (it was made with sharp: `sharp("haze.svg").webp({ quality: 80, alphaQuality: 80 })`).
 *
 *  Five long wisps, each three layers on one spine: a soft violet body above it, a pink band nearer to it, an amber
 *  line on it (toned down in #474, the lowest wisps most: the last light, not a light of its own); their ends fade out. The pattern repeats every 1250 (the width of the glass) and is drawn twice side by
 *  side, so the image can slide by one of them without a seam. */
const TAU = Math.PI * 2;
const PERIOD = 1250;
/** x and y of its middle, length, thickness, tilt in degrees, how far its spine waves, where it swells (under 1: to the left), opacity, the amber's strength, a phase, how many waves its spine makes */
const WISPS: readonly (readonly [number, number, number, number, number, number, number, number, number, number, number])[] = [
  [300, 22, 1150, 92, -3, 20, 0.8, 0.5, 0.31, 0.6, 0.5],
  [560, 46, 900, 60, 4, 14, 1.3, 0.42, 0.39, 2.4, 0.5],
  [900, 88, 1400, 104, -5, 36, 1.2, 0.5, 0.49, 4.1, 1.05],
  [1060, 124, 820, 54, 3, 12, 0.7, 0.42, 0.5, 5.2, 0.5],
  [210, 150, 900, 56, 2, 14, 1.4, 0.4, 0.52, 1.5, 0.5],
];
const STEPS = 64;

/** A wisp's outline between two edges, each a share of its thickness off the spine (negative: above it). */
function shape(length: number, thick: number, wave: number, skew: number, phase: number, turns: number, from: number, to: number): string {
  const ts = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);
  const x = (t: number) => (t - 0.5) * length;
  const spine = (t: number) => wave * (0.75 * Math.sin(TAU * turns * t + phase) + 0.25 * Math.sin(TAU * 1.1 * t ** 1.3 + phase * 2.3));
  const swell = (t: number) => thick * Math.sin(Math.PI * t ** skew) ** 1.4 * (0.75 + 0.25 * Math.sin(TAU * 1.6 * t + phase * 1.3));
  const edge = (k: number) => (t: number) => `${x(t).toFixed(1)} ${(spine(t) + k * swell(t)).toFixed(1)}`;
  return `M${[...ts.map(edge(from)), ...ts.toReversed().map(edge(to))].join(" L")} Z`;
}

const wisps = WISPS.map(([cx, cy, length, thick, tilt, wave, skew, opacity, amber, phase, turns]) => {
  const copies = [-3, -2, -1, 0, 1, 2].map((n) => `<g transform="translate(${cx + 40 + n * PERIOD} ${cy}) rotate(${tilt})"><g mask="url(#fade)">`
    + `<path d="${shape(length, thick, wave, skew, phase, turns, -1, 0)}" fill="#7a63a8" opacity="0.85" filter="url(#body)"/>`
    + `<path d="${shape(length, thick, wave, skew, phase, turns, -0.5, 0)}" fill="#b884b0" opacity="0.8" filter="url(#band)"/>`
    + `<path d="${shape(length * 0.86, thick, wave, skew, phase, turns, -0.26, 0.03)}" fill="#f0a070" opacity="${amber}" filter="url(#edge)"/>`
    + `</g></g>`);
  return `<g opacity="${opacity}">${copies.join("")}</g>`;
});

console.log(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${40 - PERIOD} 0 ${2 * PERIOD} 320" width="${2 * PERIOD}" height="320"><defs>`
  + `<filter id="body" x="-10%" y="-150%" width="120%" height="400%"><feGaussianBlur stdDeviation="10"/></filter>`
  + `<filter id="band" x="-10%" y="-150%" width="120%" height="400%"><feGaussianBlur stdDeviation="5"/></filter>`
  + `<filter id="edge" x="-10%" y="-300%" width="120%" height="700%"><feGaussianBlur stdDeviation="2.4"/></filter>`
  + `<linearGradient id="ends" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.3" stop-color="#fff"/><stop offset="0.7" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`
  + `<mask id="fade" maskContentUnits="objectBoundingBox"><rect x="-0.1" y="-3" width="1.2" height="7" fill="url(#ends)"/></mask>`
  + `</defs>${wisps.join("")}</svg>`);

/** Draws the aurora of the Xmas wallpaper (#452) as eight SVG files: `pnpm exec tsx scripts/xmas-aurora.ts <folder>`.
 *  The scene shows them as images, `src/ambience/xmas/aurora-*.webp`: the curtain is some 800 blurred strips, too heavy
 *  to draw live while it moves. Each file is rasterised at its own size (1230 by 560) to WebP, quality 82; no tool for
 *  that is a dependency here (they were made with sharp: `sharp("body.svg").webp({ quality: 82, alphaQuality: 80 })`).
 *
 *  `body`: two curtains of narrow strips along a waving lower edge, the front one lit at its base and fading upward,
 *  the far one dissolving, blurred sideways only so the edge stays; soft glows behind them and hints of violet above.
 *  `rays1`, `rays2`: the filaments, in two sets that the scene fades and shifts apart. `glow0` to `glow4`: the lit
 *  base of five stretches of the front curtain, which the scene lights in turn.
 *
 *  The tables are the random values of the drawing the owner approved (canvas board "Xmas, the aurora, try 8"):
 *  a wave is `[cycles, phase, weight]`, a ray `[strip, width, height as a share of the strip's, opacity, lean in degrees]`. */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Wave = readonly [number, number, number];
type Ray = readonly [number, number, number, number, number];
interface Tables { height: readonly Wave[]; edge: readonly Wave[]; strength: readonly Wave[]; phase: number; violet: readonly Wave[]; rays: readonly Ray[] }
interface Strip { x: number; y: number; h: number }

const FRONT: Tables = {
  height: [
    [3.4952291424628394, 3.5171536315858307, 0.9545263504142376],
    [3.5801604486385497, 3.190860825284238, 0.7524308973099382],
    [1.7818262006712104, 3.216416839445771, 0.7779296321300812],
    [5.6750519841276965, 0.5913951172403864, 0.5820407575747153],
    [1.1802914399477722, 5.087146642374107, 0.8160630895247434],
    [0.8680341527670143, 6.17130327037134, 0.9788546686753401],
  ],
  edge: [
    [3.637252343606708, 4.131021568570658, 0.7998462826749029],
    [1.5126422587223538, 0.06823817645297502, 0.6248526952380187],
    [2.353908092661321, 5.091566975505074, 0.8143555918232108],
    [4.449325047857492, 3.507211506657708, 0.7967926515232007],
    [1.5299378861446593, 2.7649458029756837, 0.4973603934333332],
    [6.398227081787665, 0.3696041496926751, 0.8912920767052482],
  ],
  strength: [
    [2.257654346979031, 4.3056029530221505, 0.8104491508096665],
    [6.0357514328955535, 1.166939400471521, 0.5383351653792808],
    [1.541823476277874, 1.4147404484452901, 0.8404141613276638],
    [1.433363345662444, 3.338349042292953, 0.5283445182950445],
    [2.48580322408552, 2.711699178221691, 0.9025939063019789],
    [4.493773746395433, 0.09068139940685768, 0.565502112363494],
    [1.5389460604167333, 5.474443408869582, 0.8858437667266363],
    [5.758699763414876, 5.192206563508008, 0.8468500916813246],
    [6.675669867492063, 4.987407461839796, 0.5540247858572176],
  ],
  phase: 0.6712234984745235,
  violet: [
    [3.0385324159729374, 1.4496514015104072, 0.49962203458848115],
    [6.448533982545363, 3.6312979921222595, 0.8140795943891603],
    [4.139580644454298, 2.409878427299718, 0.8389745239760877],
    [4.289138937441264, 4.908484476688579, 0.796948583414453],
    [5.971507311741529, 2.760797134948571, 0.49302965247630415],
  ],
  rays: [
    [271, 9, 1.01774682641957, 0.102, 3],
    [349, 4, 1.0662217517185946, 0.143, 3],
    [384, 4, 0.935391381533323, 0.106, 0],
    [284, 2, 1.1126972538804045, 0.192, 3],
    [464, 1.5, 1.241270016813146, 0.138, 0],
    [27, 2, 0.9322967528026691, 0.115, -5],
    [53, 13, 1.1673521684672363, 0.037, 3],
    [469, 1.5, 1.2693900380570102, 0.062, 0],
    [415, 9, 1.1021019220276247, 0.066, 0],
    [424, 9, 1.0176925728841453, 0.072, -3],
    [445, 13, 1.2799670464699562, 0.058, 4],
    [170, 4, 1.0358463330356293, 0.15, -3],
    [441, 1.5, 1.1697077662469373, 0.034, 0],
    [308, 13, 0.9346819309287772, 0.047, 3],
    [325, 13, 1.0155129788380814, 0.078, -3],
    [439, 13, 1.022822711606978, 0.047, -5],
    [488, 9, 1.0919704237786876, 0.108, -5],
    [265, 1.5, 1.2379985823408763, 0.136, 0],
    [477, 13, 1.167029672422165, 0.096, 0],
    [450, 9, 0.8750146035010449, 0.092, 4],
    [265, 3, 0.9410937464630738, 0.133, 0],
    [429, 1.5, 0.7632594452355653, 0.14, -3],
    [389, 2, 0.7825543012529704, 0.057, -5],
    [264, 13, 1.2806415142512426, 0.081, 4],
    [397, 13, 0.9865763177086145, 0.058, 0],
    [207, 4, 0.7413855972917942, 0.196, 0],
    [288, 9, 0.8818751478804249, 0.058, 0],
    [427, 3, 0.8622242844152566, 0.121, 0],
    [375, 3, 1.345476082942639, 0.149, 0],
    [447, 2.5, 1.1392829233715145, 0.109, -3],
    [373, 2.5, 0.7198092145524285, 0.061, -5],
    [447, 3, 1.2525450077086762, 0.191, -5],
    [42, 1.5, 1.192239178387256, 0.164, 3],
    [162, 13, 0.9114210419782356, 0.017, 4],
    [27, 6, 1.1193432107832413, 0.042, 0],
    [435, 2, 1.1065519104697985, 0.04, 0],
    [172, 1.5, 0.765095079600252, 0.04, 0],
    [263, 4, 1.1963686478692985, 0.046, 0],
    [360, 2.5, 0.9846580473932471, 0.039, 0],
    [270, 4, 1.3455664994130734, 0.073, 0],
    [455, 1.5, 1.119067683362014, 0.073, 4],
    [340, 6, 1.3468235614127977, 0.089, 0],
    [40, 1.5, 0.7761275879819964, 0.091, -5],
    [277, 6, 1.2411020661240564, 0.03, 0],
    [281, 4, 0.756888770610999, 0.069, 0],
    [172, 9, 0.857927248516448, 0.108, -3],
    [27, 1.5, 0.8645562234439146, 0.063, -3],
    [426, 1.5, 1.0744381317532374, 0.117, 0],
    [425, 13, 1.0450174175105928, 0.037, -5],
    [159, 1.5, 1.2974472373556618, 0.087, 0],
    [293, 4, 0.9358745235588242, 0.06, -3],
    [58, 2, 0.8504824575208474, 0.063, -3],
    [445, 13, 1.303708334417097, 0.103, 0],
    [230, 2, 0.9532722343779886, 0.074, 0],
    [407, 2, 1.2329745775337457, 0.163, 4],
    [259, 2, 0.7562250169888602, 0.067, 0],
    [480, 2.5, 1.3273199343653106, 0.176, -5],
    [165, 13, 1.1721937596736856, 0.107, 0],
    [37, 4, 0.8713588378771235, 0.158, 0],
    [374, 6, 1.345863236561748, 0.022, 0],
    [403, 6, 1.1793835158882164, 0.03, 4],
    [471, 9, 1.1952539284144286, 0.09, 3],
    [306, 13, 1.2802870221151021, 0.041, -3],
    [476, 2.5, 0.8290628024669451, 0.104, 0],
  ],
};
const BACK: Tables = {
  height: [
    [0.6785807833470429, 0.7062228724830569, 0.6357024169304455],
    [4.976731350100908, 0.8714208338131934, 0.4674661377156324],
    [2.0835350852732817, 4.760093973063602, 0.48844073257616705],
    [5.340193273216038, 4.160515800837748, 0.4819471146069581],
    [4.0282351843058475, 2.8133020642579365, 0.6475420499068304],
    [6.976599626211236, 0.5850361129644991, 0.41221987502387714],
  ],
  edge: [
    [1.0954994166611463, 1.3421938729332894, 0.5818770022616713],
    [6.361367570771931, 3.1180463679652983, 0.8321443425352139],
    [1.2415063536033806, 3.197683008001934, 0.9058437573480418],
    [3.945915588882794, 5.93572990427812, 0.9290800801013601],
    [2.9741483021360526, 0.0046878703052959676, 0.8531603117951818],
    [1.4090189230280146, 0.059130047969360035, 0.838410491226586],
  ],
  strength: [
    [4.2501019080759885, 3.9724370685347177, 0.8902023159299641],
    [2.374661468456607, 4.095756973330051, 0.9344865733355687],
    [6.416502548568756, 1.1718929734396812, 0.7910362656646976],
    [4.54955057828459, 3.1629167711139834, 0.9797187791184758],
    [3.980903839157347, 2.79761400024001, 0.9661366939824142],
    [4.667966893709778, 1.89308890237202, 0.5855556511204318],
    [3.7750436257770463, 0.3304832469557537, 0.764549017816075],
    [5.309469493733662, 2.6775279720641803, 0.9079527211806869],
    [6.539101091359216, 3.4909878511017562, 0.8088115613711724],
  ],
  phase: 3.3233990265386066,
  violet: [
    [0.8467317717592323, 4.37450643449419, 0.4863599328372166],
    [3.5602064309061605, 4.220081079919467, 0.8757707629931766],
    [3.500411062183759, 3.1307367532427257, 0.4114942648146087],
    [3.3672885692892174, 2.3396991232997313, 0.9113731799145118],
    [4.100696987462436, 4.745795660388942, 0.6604408833113404],
  ],
  rays: [
    [216, 13, 0.8019533594964733, 0.044, -3],
    [166, 3, 0.8620649643877463, 0.045, 0],
    [25, 13, 0.790198821959287, 0.013, 0],
    [20, 2.5, 1.2028359069679884, 0.036, 0],
    [181, 9, 1.3295619033196364, 0.02, 0],
    [206, 6, 0.7947062412014436, 0.02, 3],
    [185, 4, 0.9014726555420337, 0.05, 0],
    [173, 4, 1.158034937191591, 0.088, 0],
    [205, 1.5, 0.9722377049775415, 0.048, -5],
    [179, 3, 1.3203564094583622, 0.085, -3],
    [166, 6, 1.0008523435908137, 0.044, 0],
    [213, 6, 0.7592669117116495, 0.046, 0],
    [193, 2, 0.9059199906811952, 0.061, -5],
    [206, 1.5, 1.014465953074352, 0.02, 3],
    [174, 13, 0.9234913858554668, 0.035, 0],
    [147, 13, 1.114910842264211, 0.021, 0],
  ],
};

const TAU = Math.PI * 2;
/** A sum of waves between -1 and 1, read at a place along the curtain (0 to 1). */
const noise = (waves: readonly Wave[]) => {
  const total = waves.reduce((sum, [, , weight]) => sum + weight, 0);
  return (t: number) => waves.reduce((sum, [cycles, phase, weight]) => sum + weight * Math.sin(TAU * cycles * t + phase), 0) / total;
};
const rect = (x: number, y: number, w: string, h: number, fill: string, opacity: string, more = "") =>
  `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w}" height="${h.toFixed(1)}" fill="url(#${fill})" opacity="${opacity}"${more}></rect>`;

interface Shape { x0: number; x1: number; ya: number; yb: number; folds: number; foldX: number; foldY: number; height: number; n: number; alpha: number; edgeBias: number; sway: number; far: boolean }

/** A curtain: its strips as markup, and where each one stands (its foot and its height). */
function curtain(tables: Tables, { x0, x1, ya, yb, folds, foldX, foldY, height, n, alpha, edgeBias, sway, far }: Shape): { markup: string[]; strips: Strip[] } {
  const [tall, edge, strength] = [noise(tables.height), noise(tables.edge), noise(tables.strength)];
  const amp = ((x1 - x0) / (TAU * folds)) * foldX;
  const rows = Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    const a = TAU * folds * t + tables.phase + 1.5 * Math.sin(TAU * 0.7 * t) + 0.8 * Math.sin(TAU * 1.9 * t + 2); // uneven folds
    const deep = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(TAU * 1.1 * t + tables.phase * 2)) ** 0.7; // some folds deeper than others
    const e = edge(t) + edgeBias;
    return {
      x: x0 + (x1 - x0) * t + amp * deep * Math.sin(a),
      y: ya + (yb - ya) * t ** 0.85 + foldY * deep * Math.cos(a) + sway * Math.sin(TAU * 1.45 * t + 0.6),
      h: height * (1 + 0.28 * tall(t)) * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 1.6 + 0.15))),
      fill: far ? "far" : e > 0.3 ? "hi" : e > -0.15 ? "mid" : "lo",
      // the curtain fades in and out at its ends
      o: alpha * (0.75 + 0.45 * strength(t)) * Math.max(0, Math.min(1, t / 0.08, (1 - t) / 0.04)),
    };
  });
  const mean = (x1 - x0) / (n - 1);
  const markup = rows.map(({ x, y, h, fill, o }, i) => {
    // where the strips crowd (a fold) each one is fainter, so a fold brightens softly and is not a pillar
    const step = Math.abs(rows[Math.min(n - 1, i + 1)]!.x - rows[Math.max(0, i - 1)]!.x) / 2;
    return rect(x - 2.5, y - h, "5", h, fill, Math.max(0.02, o * Math.min(1.12, Math.max(0.5, (step / mean) ** 0.6))).toFixed(3));
  });
  return { markup, strips: rows.map(({ x, y, h }) => ({ x, y, h })) };
}

/** Hints of violet in the upper part of a curtain, in a few zones. */
function violet(strips: readonly Strip[], waves: readonly Wave[]): string[] {
  const at = noise(waves);
  return strips.flatMap(({ x, y, h }, i) => {
    const v = at(i / (strips.length - 1));
    return v > 0.05 ? [rect(x - 3, y - h * 1.08, "6", h * 0.6, "violet", Math.min(0.2, 0.34 * v).toFixed(3))] : [];
  });
}

/** The filaments: thin ones may be bright, a wide one is a faint wash; some lean. */
const rays = (strips: readonly Strip[], table: readonly Ray[]): string[] =>
  table.map(([at, w, share, opacity, lean]) => {
    const { x, y, h } = strips[at]!;
    const top = h * share;
    return rect(x - w / 2, y - top, w.toFixed(1), top - 6, "ray", `${opacity}`, ` transform="rotate(${lean} ${x.toFixed(1)} ${y.toFixed(1)})"`);
  });

/** A closed shape between two shares of the curtain's height, for a soft glow. */
function band(strips: readonly Strip[], low: number, high: number, every = 6): string {
  const some = strips.filter((_, i) => i % every === 0);
  const up = some.map(({ x, y, h }) => `${x.toFixed(0)} ${(y - h * high).toFixed(0)}`);
  const down = some.toReversed().map(({ x, y, h }) => `${x.toFixed(0)} ${(y - h * low).toFixed(0)}`);
  return `M${[...up, ...down].join(" L")} Z`;
}

const stops = (list: readonly (readonly [number, string, number])[]) => list.map(([offset, colour, opacity]) => `<stop offset="${offset}" stop-color="${colour}" stop-opacity="${opacity}"></stop>`).join("");
const gradient = (id: string, list: readonly (readonly [number, string, number])[]) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops(list)}</linearGradient>`;
const blur = (id: string, box: string, deviation: string) => `<filter id="${id}" filterUnits="userSpaceOnUse" ${box}><feGaussianBlur stdDeviation="${deviation}"></feGaussianBlur></filter>`;
/** A strip's light, top to bottom: turquoise fading in, emerald near the base, a lit edge, a short spill under it. */
const lit = (id: string, [a, b, c, d, e, f]: readonly number[], base: string, edge: string) =>
  gradient(id, [[0, "#2fe0c8", 0], [0.3, "#35e6d0", a!], [0.55, "#30e2b4", b!], [0.74, "#22e090", c!], [0.87, base, d!], [0.915, edge, e!], [0.95, base, f!], [1, base, 0]]);
const DEFS = [
  lit("hi", [0.19, 0.48, 0.86, 0.99, 1, 0.45], "#1fe884", "#c4ffe0"),
  lit("mid", [0.17, 0.43, 0.78, 0.88, 0.95, 0.43], "#1fe884", "#86f7b8"),
  lit("lo", [0.14, 0.36, 0.66, 0.74, 0.85, 0.38], "#1cdc7c", "#4fea9c"),
  gradient("far", [[0, "#2fe0c8", 0], [0.4, "#35e6d0", 0.3], [0.7, "#28e0a0", 0.62], [0.84, "#22e090", 0.5], [1, "#22e090", 0]]),
  gradient("violet", [[0, "#b06cff", 0], [0.45, "#a765f5", 0.9], [1, "#c58cff", 0]]),
  gradient("ray", [[0, "#bff7ee", 0], [0.6, "#c8fff0", 0.8], [0.93, "#d8ffe8", 1], [1, "#d8ffe8", 0.2]]),
  gradient("glow", [[0, "#46ffb4", 0], [0.6, "#46ffb4", 0.55], [0.86, "#d4ffe8", 1], [1, "#d4ffe8", 0]]),
  blur("side", 'x="380" y="-80" width="1200" height="480"', "2.6 1.4"),
  blur("farblur", 'x="700" y="-120" width="900" height="420"', "3 6"),
  blur("soft", 'x="250" y="-180" width="1400" height="720"', "26"),
  blur("spill", 'x="380" y="-80" width="1200" height="520"', "9"),
  blur("rayblur", 'x="380" y="-120" width="1200" height="520"', "2.4 1.5"),
].join("");

const back = curtain(BACK, { x0: 860, x1: 1520, ya: 150, yb: 40, folds: 2.2, foldX: 0.5, foldY: 16, height: 125, n: 240, alpha: 0.12, edgeBias: 0, sway: 20, far: true });
const front = curtain(FRONT, { x0: 470, x1: 1530, ya: 306, yb: 150, folds: 3.0, foldX: 0.38, foldY: 30, height: 205, n: 560, alpha: 0.25, edgeBias: 0.05, sway: 38, far: false });
const halo = (low: number, high: number, colour: string, opacity: number, filter: string, every?: number) =>
  `<path d="${band(front.strips, low, high, every)}" fill="${colour}" opacity="${opacity}" filter="url(#${filter})"></path>`;
const allRays = [...rays(back.strips, BACK.rays), ...rays(front.strips, FRONT.rays)];
/** The lit base of one of five stretches of the front curtain. */
const stretch = (k: number) =>
  front.strips.flatMap(({ x, y, h }, i) => {
    const off = i / (front.strips.length - 1) - (k + 0.5) / 5;
    return Math.abs(off) < 0.2 ? [rect(x - 2.5, y - h * 0.62, "5", h * 0.66, "glow", (0.2 * Math.exp(-((off / 0.085) ** 2))).toFixed(3))] : [];
  });

const files: Record<string, string> = {
  body: [
    halo(0.55, 1.15, "#a765f5", 0.22, "soft"),
    halo(-0.16, 0.1, "#ff7ad0", 0.14, "soft"),
    halo(0.05, 0.7, "#2fe0c8", 0.14, "soft"),
    halo(-0.07, 0.16, "#46ffb4", 0.3, "spill", 3),
    `<g filter="url(#farblur)" opacity="0.7">${back.markup.join("")}</g>`,
    `<g filter="url(#side)">${front.markup.join("")}</g>`,
    `<g filter="url(#spill)">${[...violet(front.strips, FRONT.violet), ...violet(back.strips, BACK.violet)].join("")}</g>`,
  ].join(""),
  rays1: `<g filter="url(#rayblur)">${allRays.filter((_, i) => i % 2 === 0).join("")}</g>`,
  rays2: `<g filter="url(#rayblur)">${allRays.filter((_, i) => i % 2 === 1).join("")}</g>`,
  ...Object.fromEntries([0, 1, 2, 3, 4].map((k) => [`glow${k}`, `<g filter="url(#side)">${stretch(k).join("")}</g>`])),
};

const folder = process.argv[2];
if (!folder) throw new Error("usage: tsx scripts/xmas-aurora.ts <folder>");
mkdirSync(folder, { recursive: true });
// The images sit in the scene at x 250, y -40, 1230 by 560: past its right edge and above its top, so the sway uncovers nothing.
for (const [name, inner] of Object.entries(files))
  writeFileSync(join(folder, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="250 -40 1230 560" width="1230" height="560"><defs>${DEFS}</defs>${inner}</svg>`);

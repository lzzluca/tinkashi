// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, waitFor } from "@testing-library/react";
import { particlesFor } from "../guide/motion";
import { SEASONS, type Season } from "./season";
import type { Wallpaper } from "./store";

const read = (path: string) => readFileSync(`${process.cwd()}/src/${path}`, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const roomCss = read("ambience/room.css");
const seasonCss = Object.fromEntries(SEASONS.map((season) => [season, read(`ambience/harbour/${season}.css`)])) as Record<Season, string>;
const indexCss = read("index.css");
const guideCss = read("guide/guide.css");

const STORED = "ink:ambience";
// A scene is a large module loaded on demand: the first render of each takes its time.
vi.setConfig({ testTimeout: 30_000 });
const LOADED = { timeout: 15_000 };

/** The app as a browser opens it: the store read from localStorage, the document bound to it, the backdrop on the page. */
async function open() {
  vi.resetModules();
  const { bindAmbienceToDocument, useAmbienceStore } = await import("./store");
  const Backdrop = (await import("./Backdrop")).default;
  const unbind = bindAmbienceToDocument();
  const { container } = render(<Backdrop />);
  const choose = (wallpaper: Wallpaper) => act(() => useAmbienceStore.getState().setWallpaper(wallpaper));
  const inSeason = (season: Season) => act(() => useAmbienceStore.getState().chooseSeason(season));
  return { container, choose, inSeason, unbind, wallpaper: () => useAmbienceStore.getState().wallpaper };
}
/** The scene on screen, once the one with this viewBox has loaded and the one before it is gone. */
const scene = (container: HTMLElement, viewBox: string) =>
  waitFor(() => {
    const svgs = container.querySelectorAll("svg");
    expect(svgs).toHaveLength(1);
    expect(svgs[0]).toHaveAttribute("viewBox", viewBox);
    return svgs[0]!;
  }, LOADED);
const HARBOUR = "0 0 1440 900";
const ROOM = "-480 0 2400 900";

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  delete document.documentElement.dataset.ambience;
  delete document.documentElement.dataset.season;
});

describe("the harbour, chosen", () => {
  it("shows its scene behind the app and names itself on the document; the Room and None are as before", async () => {
    const { container, choose, unbind } = await open();
    choose("harbour");
    expect(document.documentElement.dataset.ambience).toBe("harbour");
    // The drawing as it is: 1440 by 900, cropped to fill the window.
    const svg = await scene(container, HARBOUR);
    expect(svg).toHaveAttribute("preserveAspectRatio", "xMidYMid slice");
    expect(svg).toHaveStyle({ position: "absolute", width: "100%", height: "100%" });

    choose("room");
    expect(document.documentElement.dataset.ambience).toBe("room");
    await scene(container, ROOM);

    choose("none");
    expect(document.documentElement.dataset.ambience).toBe("none");
    expect(container).toBeEmptyDOMElement();
    unbind();
  });

  // The default is Xmas, shown only in its days (store.test.ts, on fixed dates): here the day is today's.
  it("survives a reload, and an account with nothing stored still starts on the default", async () => {
    const first = await open();
    expect(first.wallpaper()).toBe("xmas");
    first.choose("harbour");
    first.unbind();
    cleanup();

    const again = await open();
    expect(again.wallpaper()).toBe("harbour");
    expect(document.documentElement.dataset.ambience).toBe("harbour");
    await scene(again.container, HARBOUR);
    again.unbind();
    cleanup();

    localStorage.removeItem(STORED);
    const fresh = await open();
    expect(fresh.wallpaper()).toBe("xmas");
    fresh.unbind();
  });

  it("cannot be reached by keyboard or by a screen reader, and takes no click", async () => {
    const { container, choose, unbind } = await open();
    choose("harbour");
    await scene(container, HARBOUR);
    const room = container.firstElementChild!;
    expect(room).toHaveAttribute("aria-hidden", "true");
    expect(room).toHaveAttribute("inert");
    expect(room).toHaveClass("room", "pointer-events-none", "fixed", "-z-10");
    expect(room.querySelectorAll("a, button, input, [tabindex], [href], [onclick]")).toHaveLength(0);
    unbind();
  });
});

const drawing = async (season: Season) => {
  const { container, choose, inSeason, unbind } = await open();
  choose("harbour");
  inSeason(season);
  expect(document.documentElement.dataset.season).toBe(season);
  const svg = await scene(container, HARBOUR);
  unbind();
  return svg;
};
const classesOf = (svg: Element) => new Set([...svg.querySelectorAll("[class]")].flatMap((el) => [...el.classList]));
const SHARED = ["star", "flame", "flick", "lap", "glint", "halo", "refl", "moonpath", "rock", "sway", "slow"];
/** How many elements carry each shared class: the board's (#456), and what a season adds to them or takes away. */
const BOARD = [46, 1, 17, 36, 148, 14, 1, 1, 1, 2, 1];
const COUNTS: Record<Season, number[]> = {
  // leaves and petals float on the water, lapping with it
  autumn: [46, 1, 17, 70, 148, 14, 1, 1, 1, 2, 1],
  winter: BOARD,
  spring: [46, 1, 17, 70, 148, 14, 1, 1, 1, 2, 1],
  // three more boats: their lamps, and their swaying
  summer: [46, 2, 17, 36, 148, 14, 1, 1, 1, 5, 3],
};

describe.each(SEASONS)("the harbour's drawing in %s", (season) => {
  it("is board J's, with two chimneys and the trees along the far quay, under names of its own", async () => {
    const svg = await drawing(season);
    expect(SHARED.map((name) => svg.querySelectorAll(`.harbour-${name}`).length)).toEqual(COUNTS[season]);
    expect(svg.querySelectorAll("#harbour-chimneys > rect")).toHaveLength(4);
    expect(svg.querySelectorAll("#harbour-trees")).toHaveLength(1);
    // No class and no id it could share with the Room or the app; what is the season's own says so.
    const classes = [...classesOf(svg)];
    expect(classes.filter((name) => !name.startsWith("harbour-"))).toEqual([]);
    const own = classes.filter((name) => !SHARED.includes(name.slice("harbour-".length)));
    expect(own.length).toBeGreaterThan(0);
    for (const name of own) expect(name).toMatch(new RegExp(`^harbour-${season}-`));
    const ids = [...svg.querySelectorAll("[id]")].map((el) => el.id);
    expect(ids.filter((id) => !id.startsWith("harbour-"))).toEqual([]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(expect.arrayContaining(["harbour-glow", "harbour-lamp", "harbour-quay", "harbour-sea", "harbour-sky"]));
    for (const [, id] of svg.outerHTML.matchAll(/url\(#([^)]+)\)/g)) expect(ids, id).toContain(id);
  });

  it("moves as on the board: a rule for every class, on keyframes of its own", async () => {
    const svg = await drawing(season);
    const css = roomCss + seasonCss[season];
    for (const name of classesOf(svg)) expect(css, name).toContain(`.${name}`);
    const keyframes = new Set([...css.matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]));
    const harbourRules = [...css.matchAll(/([^{}]*\.harbour-[^{}]*)\{([^}]*)\}/g)];
    const animations = harbourRules.flatMap(([, , body]) => [...body!.matchAll(/animation:([\w-]+)/g)].map((m) => m[1]!));
    expect(animations.length).toBeGreaterThan(0);
    for (const name of animations) {
      expect(name).toMatch(/^harbour-/);
      expect(keyframes).toContain(name);
    }
    for (const [, name] of seasonCss[season].matchAll(/@keyframes ([\w-]+)/g)) expect(name).toMatch(new RegExp(`^harbour-${season}-`));
    // The boat in front 5.5 s and the others 13 s and 16 s, in every season.
    expect(roomCss).toMatch(/\.harbour-rock\{[^}]*animation:harbour-rock 5\.5s/);
    expect(roomCss).toMatch(/\.harbour-sway\{[^}]*animation:harbour-sway 13s/);
    expect(roomCss).toMatch(/\.harbour-sway\.harbour-slow\{[^}]*animation-duration:16s/);
  });

  it("is still under reduced motion: all its motion is the stylesheets', which the one rule stops", async () => {
    const svg = await drawing(season);
    expect(svg.closest(".room")).not.toBeNull();
    expect(roomCss).toMatch(/@media \(prefers-reduced-motion: reduce\)\{\.room \*\{animation:none !important\}\}/);
    // Nothing animated outside the stylesheets' reach: inline, only when an animation starts and how long it lasts.
    expect(svg.querySelectorAll("animate, animateTransform, animateMotion, set")).toHaveLength(0);
    for (const el of svg.querySelectorAll("[style]")) {
      const properties = el.getAttribute("style")!.split(";").map((rule) => rule.split(":")[0]!.trim()).filter(Boolean);
      expect(properties.filter((property) => !["animation-delay", "animation-duration"].includes(property))).toEqual([]);
    }
  });
});

describe("the harbour's four scenes", () => {
  const count = (svg: Element, selector: string) => svg.querySelectorAll(selector).length;

  it("are the boards': leaves and mist, snow and smoke, petals and barrels of flowers, more boats, a motor, fish, fireflies and gulls", async () => {
    const autumn = await drawing("autumn");
    expect(["cloud", "leaf", "mist"].map((name) => count(autumn, `.harbour-autumn-${name}`))).toEqual([2, 11, 1]);
    expect(count(autumn, "#harbour-leaves-on-water")).toBe(1);
    cleanup();
    const winter = await drawing("winter");
    expect(["snow-far", "snow-mid", "snow-near", "smoke"].map((name) => count(winter, `.harbour-winter-${name}`))).toEqual([1, 1, 1, 6]);
    cleanup();
    const spring = await drawing("spring");
    expect([count(spring, ".harbour-spring-petal"), count(spring, "#harbour-planters"), count(spring, "#harbour-petals-on-water")]).toEqual([14, 1, 1]);
    cleanup();
    const summer = await drawing("summer");
    expect(["fish", "splash-a", "splash-b", "firefly"].map((name) => count(summer, `.harbour-summer-${name}`))).toEqual([10, 10, 10, 16]);
    expect([count(summer, "#harbour-moreboats"), count(summer, ".harbour-rock #harbour-motor")]).toEqual([1, 1]);
    // three gulls cross the sky behind the houses, after the veil
    expect([count(summer, ".harbour-summer-gulls"), count(summer, "#harbour-sky-veil + .harbour-summer-gulls > .harbour-summer-gull")]).toEqual([1, 3]);
  });

  it("share one lived-in quay (#456): broken reflections, steady lanterns in breathing halos, gables and a quarter behind, no clouds", async () => {
    for (const season of SEASONS) {
      const svg = await drawing(season);
      // each lamp's reflection is strokes that twinkle, the moon's a full column of them
      expect([count(svg, ".harbour-refl > rect.harbour-glint"), count(svg, ".harbour-refl path"), count(svg, ".harbour-moonpath > ellipse")], season).toEqual([148, 0, 67]);
      // the lantern is steady, the halo around it is what moves; the mast lights still flicker
      expect([count(svg, "rect.harbour-flame"), count(svg, "circle.harbour-halo")], season).toEqual([0, 14]);
      expect([count(svg, "#harbour-gables"), count(svg, "#harbour-backdrop > polygon"), count(svg, ".harbour-cloud")], season).toEqual([1, 10, 0]);
      // the facades are shaded under the eaves and at the foot, by no light from one side, and softly: each shade fades out, none is a band
      expect([count(svg, 'polygon[fill^="url(#harbour-eave-"]'), count(svg, 'polygon[fill^="url(#harbour-foot-"]'), count(svg, 'polygon[fill="#0b0c20"][opacity="0.34"], polygon[fill="#0b0c20"][opacity="0.24"]')], season).toEqual([12, 12, 0]);
      // a gable's wall runs down into the facade and fades into its shade: no block of wall, no band under its roof
      expect([count(svg, '#harbour-gables > polygon[fill^="url(#harbour-gablewall-"]'), count(svg, '#harbour-gables > polygon[opacity="0.35"]')], season).toEqual([3, 0]);
      cleanup();
    }
    expect(roomCss).toMatch(/\.harbour-glint\{[^}]*animation:harbour-glint/);
    expect(roomCss).toMatch(/\.harbour-halo\{[^}]*animation:harbour-halo/);
    expect(roomCss).not.toMatch(/harbour-cloud|harbour-drift|harbour-wobble/);
  });

  it("Autumn's trees are not one colour, its clouds have no flat base, and dry leaves lie still on our quay (#459)", async () => {
    const autumn = await drawing("autumn");
    const fills = new Set([...autumn.querySelectorAll("#harbour-trees circle")].map((el) => el.getAttribute("fill")));
    // one tone of each tree's own colours: ochre, copper, burnt orange, the reddish one
    expect([...fills]).toEqual(expect.arrayContaining(["#bd9a4a", "#b87a44", "#c06832", "#a84c3a"]));
    const clouds = [...autumn.querySelectorAll(".harbour-autumn-cloud path")].map((el) => el.getAttribute("d")!);
    expect([clouds.length, clouds.filter((d) => d.includes("L")).length]).toEqual([8, 0]);
    const leaves = [...autumn.querySelectorAll("#harbour-leaves-on-quay > ellipse")];
    expect([leaves.length, leaves.filter((el) => el.hasAttribute("class")).length]).toEqual([132, 0]);
    // the two nearest trees are reflected in the water: a glow and broken strokes each
    expect([count(autumn, "#harbour-autumn-treerefl > ellipse"), count(autumn, "#harbour-autumn-treerefl > rect")]).toEqual([2, 25]);
    cleanup();
    for (const season of ["winter", "spring", "summer"] as const) {
      expect(count(await drawing(season), "#harbour-leaves-on-quay"), season).toBe(0);
      cleanup();
    }
  });

  it("Summer is a blue-hour evening: its own sky and water, a string of bulbs that hangs, boats of three kinds, fireflies with a halo (#461)", async () => {
    const summer = await drawing("summer");
    const stops = (id: string) => [...summer.querySelectorAll(`#${id} > stop`)].map((el) => el.getAttribute("stop-color"));
    expect([stops("harbour-sky")[0], stops("harbour-sky").at(-1), stops("harbour-sea")[1]]).toEqual(["#16246a", "#e39d68", "#3f7896"]);
    expect([count(summer, "#harbour-sky"), count(summer, "#harbour-sea"), count(summer, "#harbour-summer-dusk-glow")]).toEqual([1, 1, 1]);
    // the wire starts on the wall of the first tall house, not out over the sky (the house's end is at x 431.5), and it hangs:
    // between two lamps no point of it is above the line between its two ends
    const wire = summer.querySelector("#harbour-summer-lights > path")!.getAttribute("d")!.match(/-?[\d.]+/g)!.map(Number);
    const [xs, ys] = [wire.filter((_, i) => i % 2 === 0), wire.filter((_, i) => i % 2 === 1)];
    expect(xs[0]).toBeGreaterThanOrEqual(431.5);
    const tied = xs.findIndex((x) => x >= 521.8);
    const span = ys.slice(tied, tied + 49);
    expect(Math.max(...span.slice(1, 48))).toBeGreaterThan(Math.max(span[0]!, span[48]!));
    expect(Math.min(...span.slice(1, 48))).toBeGreaterThanOrEqual(Math.min(span[0]!, span[48]!));
    expect([...summer.querySelectorAll("#harbour-summer-lights > circle, #harbour-summer-lightrefl > rect")].filter((el) => Number(el.getAttribute("cx") ?? el.getAttribute("x")) < 425)).toHaveLength(0);
    // one boat under sail, one under a canopy, one fishing boat still: a cabin's lit roof is the fishing boat's alone
    expect([count(summer, '#harbour-moreboats polygon[fill="#f2ecdc"]'), count(summer, '#harbour-moreboats polygon[fill="#d96a50"]'), count(summer, '#harbour-moreboats polygon[fill="#fff7df"]')]).toEqual([1, 1, 1]);
    expect([count(summer, '#harbour-trees circle[fill="#a9b45a"]') > 0, count(summer, '#harbour-trees circle[fill="#c2c86a"]') > 0]).toEqual([true, true]);
    expect(count(summer, "g.harbour-summer-firefly > circle")).toBe(32);
    expect(seasonCss.summer).toMatch(/#harbour-summer-lightrefl>rect/);
    cleanup();
    for (const season of ["winter", "spring", "autumn"] as const) {
      const other = await drawing(season);
      expect([count(other, "#harbour-sea"), count(other, "#harbour-summer-lights")], season).toEqual([1, 0]);
      cleanup();
    }
  });

  it("Spring's cherry trees are opaque, pink and mauve by turns, under a lavender sky, with full planters and pink on the water (#464)", async () => {
    const spring = await drawing("spring");
    // no translucent bubble is left in a crown, and a branch drawn over one hardly shows
    expect([count(spring, "#harbour-trees circle[fill-opacity]"), count(spring, '#harbour-trees path[stroke-opacity="0.28"]'), count(spring, '#harbour-trees path[stroke-opacity="0.09"]')]).toEqual([0, 0, 28]);
    const crowns = (fill: string) => count(spring, `#harbour-trees circle[fill="${fill}"]`);
    expect([crowns("#c58ba8") > 0, crowns("#ae7fa6") > 0, count(spring, '#harbour-trees ellipse[fill="#f5d4de"]') > 100, count(spring, '#harbour-trees ellipse[fill="#ecd2e6"]') > 50]).toEqual([true, true, true, true]);
    expect([...spring.querySelectorAll("#harbour-sky > stop")].map((el) => el.getAttribute("stop-color"))).toEqual(["#1c1f5e", "#4a4792", "#9478b4", "#d79cb4"]);
    // each of the three tubs has five tall flowers on stems that do not all stand straight
    const stems = [...spring.querySelectorAll('#harbour-planters > path[stroke="#2f5a34"]')].map((el) => el.getAttribute("d")!.match(/-?[\d.]+/g)!.map(Number));
    expect(stems).toHaveLength(15);
    expect([stems.some((d) => d[4]! - d[0]! > 4), stems.some((d) => d[4]! - d[0]! < -4)]).toEqual([true, true]);
    expect([count(spring, "#harbour-spring-treerefl > ellipse"), count(spring, "#harbour-spring-treerefl > rect"), count(spring, ".harbour-spring-petal.harbour-spring-near")]).toEqual([3, 32, 3]);
    expect(seasonCss.spring).toMatch(/#harbour-spring-treerefl>rect/);
    cleanup();
  });

  it("only Winter's lies under snow (#456): on roofs, sills, lamps, bollards and boats, and in a bank along our quay", async () => {
    const snowy = (svg: Element) => [count(svg, "#harbour-winter-bank"), count(svg, "#harbour-winter-drifts"), count(svg, '[fill="#d3daee"]')];
    const winter = snowy(await drawing("winter"));
    expect(winter.slice(0, 2)).toEqual([1, 1]);
    expect(winter[2]).toBe(56);
    cleanup();
    for (const season of ["autumn", "spring", "summer"] as const) {
      expect(snowy(await drawing(season)), season).toEqual([0, 0, 0]);
      cleanup();
    }
  });

  it("rest out of sight where they fall, twice a window apart where they cross, and invisible where they come and go", async () => {
    for (const [season, falling] of [["autumn", ".harbour-autumn-leaf"], ["spring", ".harbour-spring-petal"]] as const) {
      const svg = await drawing(season);
      for (const el of svg.querySelectorAll(falling)) expect(Number(el.getAttribute("cy")) + Number(el.getAttribute("ry"))).toBeLessThan(0);
      cleanup();
    }
    for (const cloud of (await drawing("autumn")).querySelectorAll(".harbour-autumn-cloud")) {
      expect(cloud.children).toHaveLength(2);
      expect(cloud.children[1]).toHaveAttribute("transform", "translate(-1440 0)");
    }
    // With no animation an element keeps its rule's own opacity: the fish, their splashes and the smoke have none.
    expect(seasonCss.summer).toMatch(/\.harbour-summer-fish\{opacity:0;/);
    expect(seasonCss.summer).toMatch(/\.harbour-summer-splash-a,\.harbour-summer-splash-b\{opacity:0;/);
    expect(seasonCss.winter).toMatch(/\.harbour-winter-smoke\{opacity:0;/);
  });

  it("are loaded one at a time: the backdrop imports each on demand and none up front", () => {
    const backdrop = read("ambience/Backdrop.tsx");
    for (const name of ["Autumn", "Winter", "Spring", "Summer"]) {
      expect(backdrop).toContain(`lazy(() => import("./harbour/${name}"))`);
      expect(backdrop).not.toMatch(new RegExp(`^import .* from "\\./harbour/${name}"`, "m"));
    }
  });
});

describe("the harbour's tokens", () => {
  const block = (ambience: string) =>
    Object.fromEntries(
      [...indexCss.match(new RegExp(`:root\\[data-ambience="${ambience}"\\] \\{([^}]*)\\}`))![1]!.matchAll(/([\w-]+):\s*([^;]+);/g)].map(
        (m) => [m[1]!, m[2]!.trim()],
      ),
    );
  const harbour = block("harbour");

  it("are the board's", () => {
    expect(harbour).toMatchObject({
      "--canvas": "#12162f",
      "--surface": "#1b2045",
      "--ink": "#f1ead9",
      "--ink-muted": "#cfc6b4",
      "--hairline": "#343a66",
      "--surface-peach": "#2f356b",
      "--primary": "#f2b25f",
      "--primary-hover": "#f8c57f",
      "--on-primary": "#12162f",
      "--success": "#7fc8a0",
      "--error": "#ff7b6e",
      "--field": "rgba(0, 0, 0, 0.25)",
      "--tint": "0.14",
      "--panel": "rgba(16, 20, 44, 0.6)",
    });
  });

  it("set whatever Autumn's set, and the page is transparent over the room as it is for Autumn, the guide's excepted", () => {
    expect(Object.keys(harbour).sort()).toEqual(Object.keys(block("room")).sort());
    expect(indexCss).toMatch(/:root\[data-ambience="harbour"\] body \{\s*background: transparent;/);
    expect(guideCss).toMatch(/:root\[data-ambience="harbour"\] body\.guide \{[^}]*background: var\(--canvas\)/);
  });

  it("read: the ink and the muted ink on the canvas and on the surface, and the text of a primary button, at 4.5:1 or more", () => {
    const luminance = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map((at) => {
        const c = parseInt(hex.slice(at, at + 2), 16) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const contrast = (text: string, ground: string) => {
      const [dark, light] = [luminance(harbour[text]!), luminance(harbour[ground]!)].sort((a, b) => a - b);
      return (light! + 0.05) / (dark! + 0.05);
    };
    const pairs = [
      ["--ink", "--canvas"],
      ["--ink", "--surface"],
      ["--ink-muted", "--canvas"],
      ["--ink-muted", "--surface"],
      ["--on-primary", "--primary"],
    ] as const;
    const ratios = Object.fromEntries(pairs.map(([text, ground]) => [`${text} on ${ground}`, Number(contrast(text, ground).toFixed(2))]));
    for (const ratio of Object.values(ratios)) expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
});

describe("reading over the harbour", () => {
  const harbourBlock = indexCss.match(/:root\[data-ambience="harbour"\] \{([^}]*)\}/)![1]!;
  const token = (name: string) => harbourBlock.match(new RegExp(`${name}:\\s*([^;]+);`))![1]!.trim();
  const hex = (colour: string) => [1, 3, 5].map((at) => parseInt(colour.slice(at, at + 2), 16));
  const luminance = (rgb: number[]) => {
    const [r, g, b] = rgb.map((channel) => {
      const c = channel / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  /** The muted text on a veiled ground (an rgba token) with this colour of the scene behind it. */
  const mutedOn = (ground: string, behind: string) => {
    const [r, g, b, alpha] = token(ground).match(/[\d.]+/g)!.map(Number) as [number, number, number, number];
    const scene = hex(behind);
    const mixed = [r, g, b].map((channel, i) => channel * alpha + scene[i]! * (1 - alpha));
    const [dark, light] = [luminance(mixed), luminance(hex(token("--ink-muted")))].sort((x, y) => x - y);
    return (light! + 0.05) / (dark! + 0.05);
  };
  const scenes = ["Harbour", "Autumn", "Winter", "Spring", "Summer"].map((name) => readFileSync(`${process.cwd()}/src/ambience/harbour/${name}.tsx`, "utf8"));

  it("a chapter strip is as opaque as a scene card, in the Harbour only", () => {
    expect(indexCss).toMatch(/:root\[data-ambience="harbour"\] \.chapter-strip \{\s*background: var\(--card\);/);
    expect(indexCss).toMatch(/:root\[data-ambience\]:not\(\[data-ambience="none"\]\) \.chapter-strip \{[^}]*background: var\(--panel\);/);
  });

  it("the muted text passes 4.5:1 on a chapter strip over the moon, and on a side panel over the lightest sky of the four seasons", () => {
    // The lightest thing a strip can have behind it is the moon's disc.
    const moon = "#f6ecd2";
    expect(scenes[0]).toContain(`r="74" fill="${moon}"`);
    expect(mutedOn("--card", moon)).toBeGreaterThanOrEqual(4.5);
    // A side panel lies over the sky: the lightest stop of any season's gradient.
    const skies = scenes.flatMap((source) => {
      // Summer's glow at the horizon (#461) lies on its sky, under the left panel: its stops count as sky.
      const sky = [...source.matchAll(/<(linear|radial)Gradient id="harbour-(sky|summer-dusk)"[\s\S]*?<\/\1Gradient>/g)].map((m) => m[0]).join("");
      return [...sky.matchAll(/stopColor="(#[0-9a-f]{6})"/g)].map((m) => m[1]!);
    });
    expect(skies.length).toBeGreaterThanOrEqual(16);
    const lightest = skies.reduce((a, b) => (luminance(hex(a)) > luminance(hex(b)) ? a : b));
    expect(mutedOn("--panel", lightest)).toBeGreaterThanOrEqual(4.5);
  });

  it("a dark veil lies on the scene behind the centre column, fading at its two edges, and only in the Harbour", () => {
    expect(token("--centre-veil")).toBe(
      "linear-gradient(to right, transparent, rgba(10, 13, 32, 0.42) 48px, rgba(10, 13, 32, 0.42) calc(100% - 48px), transparent)",
    );
    const veils = [...indexCss.matchAll(/--centre-veil:\s*([^;]+);/g)].map((m) => m[1]!.trim());
    expect(veils.filter((veil) => veil !== "none")).toHaveLength(1);
    // The veil is the centre column's own ground: it is as wide as the column, whatever the sidebars do, and is no element of its own.
    expect(readFileSync(`${process.cwd()}/src/components/CenterSection.tsx`, "utf8")).toContain("bg-(image:--centre-veil)");
  });
});

describe("the guide, opened with the harbour chosen", () => {
  it("has no particles: the leaves are Autumn's", () => {
    expect(particlesFor("harbour", "autumn")).toBe("none");
  });
});

describe("the Harbour's shapes stay near the drawing", () => {
  // A shape drawn far past the 1440 by 900 drawing (the quay and the sea once reached x = -789,304) is invisible, but
  // Chrome sizes a layer on the whole shape: the Harbour asked about 9 GB of graphics memory on a 4K screen and flickered (#487).
  const FAR = 4000;
  it.each(SEASONS)("in %s, no point of a shape lies more than 4,000 units out", async (season) => {
    const Scene = (await import(`./harbour/${season[0]!.toUpperCase()}${season.slice(1)}.tsx`)).default;
    const { container } = render(<Scene />);
    const coordinates = [...container.querySelectorAll("polygon, polyline, line, rect, circle, ellipse")].flatMap((shape) =>
      ["points", "x", "y", "x1", "y1", "x2", "y2", "cx", "cy"].flatMap((name) =>
        (shape.getAttribute(name) ?? "").split(/[\s,]+/).filter(Boolean).map(Number),
      ),
    );
    expect(coordinates.length).toBeGreaterThan(100);
    expect(coordinates.filter((c) => Math.abs(c) > FAR)).toEqual([]);
  });
});

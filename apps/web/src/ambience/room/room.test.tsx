// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, waitFor } from "@testing-library/react";
import Backdrop from "../Backdrop";
import { SEASONS, type Season } from "../season";
import { useAmbienceStore } from "../store";

const read = (path: string) => readFileSync(`${process.cwd()}/src/${path}`, "utf8");
const css = (path: string) => read(path).replace(/\/\*[\s\S]*?\*\//g, "");
const roomCss = css("ambience/room.css");
const seasonCss = Object.fromEntries(SEASONS.map((season) => [season, css(`ambience/room/${season}.css`)])) as Record<Season, string>;
const indexCss = css("index.css");

/** The Room on screen in one season, its scene loaded. */
async function show(season: Season) {
  useAmbienceStore.setState({ wallpaper: "room", season, followSeason: false });
  const { container } = render(<Backdrop />);
  const svg = await waitFor(() => {
    const found = container.querySelector("svg");
    expect(found).not.toBeNull();
    return found!;
  }, { timeout: 15_000 });
  return { room: container.firstElementChild!, svg };
}
const classesOf = (svg: Element) => new Set([...svg.querySelectorAll("[class]")].flatMap((el) => [...el.classList]));
const SHARED = ["flick", "steam", "steam2", "lamp-light", "lamp-dark"];

// A scene is a large module loaded on demand: the first render of each takes its time.
vi.setConfig({ testTimeout: 30_000 });

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe.each(SEASONS)("the Room in %s", (season) => {
  it("is one drawing behind the app that no keyboard, screen reader or click reaches", async () => {
    const { room, svg } = await show(season);
    expect(room.querySelectorAll("svg")).toHaveLength(1);
    expect(svg).toHaveAttribute("viewBox", "-480 0 2400 900");
    expect(svg).toHaveAttribute("preserveAspectRatio", "xMidYMid slice");
    expect(room).toHaveAttribute("aria-hidden", "true");
    expect(room).toHaveAttribute("inert");
    // An image's `href` is its file, not a link.
    expect(room.querySelectorAll("a, button, input, [tabindex], [href]:not(image), [onclick]")).toHaveLength(0);
  });

  it("moves by classes of its own or the Room's, each with a rule, on keyframes named after the season", async () => {
    const { svg } = await show(season);
    const own = [...classesOf(svg)].filter((name) => !SHARED.includes(name));
    expect(own.length).toBeGreaterThan(0);
    for (const name of own) {
      expect(name).toMatch(new RegExp(`^${season}-`));
      expect(seasonCss[season], name).toContain(`.${name}`);
    }
    for (const name of SHARED.filter((shared) => classesOf(svg).has(shared))) expect(roomCss, name).toContain(`.${name}{`);
    const keyframes = [...seasonCss[season].matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]!);
    const animations = [...seasonCss[season].matchAll(/animation:([\w-]+)/g)].map((m) => m[1]!);
    expect(animations.length).toBeGreaterThan(0);
    for (const name of [...keyframes, ...animations]) expect(name).toMatch(new RegExp(`^${season}-`));
    for (const name of animations) expect(keyframes).toContain(name);
    // No gradient, clip or filter it names is missing.
    const ids = new Set([...svg.querySelectorAll("[id]")].map((el) => el.id));
    for (const [, id] of svg.outerHTML.matchAll(/url\(#([^)]+)\)/g)) expect(ids, id).toContain(id);
  });

  it("is still under reduced motion: its motion is the stylesheets', which the Room's one rule stops", async () => {
    const { svg } = await show(season);
    expect(svg.closest(".room")).not.toBeNull();
    expect(roomCss).toMatch(/@media \(prefers-reduced-motion: reduce\)\{\.room \*\{animation:none !important\}\}/);
    expect(svg.querySelectorAll("animate, animateTransform, animateMotion, set")).toHaveLength(0);
    // What a scene sets inline is only when a shared animation starts and how long it lasts.
    for (const el of svg.querySelectorAll("[style]")) {
      const properties = el.getAttribute("style")!.split(";").map((rule) => rule.split(":")[0]!.trim()).filter(Boolean);
      expect(properties.filter((property) => !["animation-delay", "animation-duration"].includes(property))).toEqual([]);
    }
  });

  it("keeps the muted text readable on a side panel over its upper sky: 4.5:1 or more", async () => {
    const { svg } = await show(season);
    const sky = svg.querySelector("#sky4 stop")!.getAttribute("stop-color")!;
    const tokens = indexCss.match(/:root\[data-ambience="room"\] \{([^}]*)\}/)![1]!;
    const token = (name: string) => tokens.match(new RegExp(`${name}:\\s*([^;]+);`))![1]!.trim();
    const [r, g, b, alpha] = token("--panel").match(/[\d.]+/g)!.map(Number) as [number, number, number, number];
    const hex = (colour: string) => [1, 3, 5].map((at) => parseInt(colour.slice(at, at + 2), 16));
    const skyRgb = hex(sky);
    const ground = [r, g, b].map((channel, i) => channel * alpha + skyRgb[i]! * (1 - alpha));
    const luminance = (rgb: number[]) => {
      const [lr, lg, lb] = rgb.map((channel) => {
        const c = channel / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * lr! + 0.7152 * lg! + 0.0722 * lb!;
    };
    const [dark, light] = [luminance(ground), luminance(hex(token("--ink-muted")))].sort((a, b) => a - b);
    expect((light! + 0.05) / (dark! + 0.05)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("the Room's four scenes", () => {
  const count = (svg: Element, selector: string) => svg.querySelectorAll(selector).length;

  it("are the boards': rain and leaves, snow and a snowman, clouds and petals, stars, gulls, trees and iced juice", async () => {
    const autumn = (await show("autumn")).svg;
    expect([count(autumn, ".autumn-rain"), count(autumn, ".autumn-leaf"), count(autumn, ".steam, .steam2")]).toEqual([1, 8, 2]);
    // A haze in the upper sky, one image behind the roofs, and four drops that run down the glass, each in its own time (#450).
    expect([count(autumn, "image#autumn-haze"), count(autumn, "#autumn-haze ~ g #far"), count(autumn, "#running > .autumn-run")]).toEqual([1, 1, 4]);
    expect(new Set([...autumn.querySelectorAll(".autumn-run")].map((drop) => drop.getAttribute("style"))).size).toBe(4);
    cleanup();
    const winter = (await show("winter")).svg;
    expect(["#snowman", "#moon", ".winter-snow-far, .winter-snow-mid, .winter-snow-near", "[class^=winter-window]"].map((s) => count(winter, s))).toEqual([1, 1, 3, 14]);
    cleanup();
    const spring = (await show("spring")).svg;
    expect([count(spring, ".spring-cloud"), count(spring, ".spring-cloud > g > g"), count(spring, ".spring-petal"), count(spring, ".steam, .steam2")]).toEqual([4, 16, 12, 2]);
    // Every flower on the sill nods on its own stem, each in its own time.
    const flowers = [...spring.querySelectorAll("#flowers > .spring-nod")];
    expect(flowers).toHaveLength(29);
    expect(spring.querySelector("#flowers")!.children).toHaveLength(29);
    // (#470) They stand in colonies, not in a row: the steps from one stem to the next are short inside a colony and long between two, and the flowers are of many heights.
    const stems = flowers.map((flower) => flower.querySelector("path")!.getAttribute("d")!.match(/^M([\d.]+) 602 .* ([\d.]+)$/)!.slice(1).map(Number));
    const steps = stems.slice(1).map(([x], i) => x! - stems[i]![0]!);
    expect([Math.min(...steps) < 31, Math.max(...steps) > 100, new Set(stems.map(([, top]) => top)).size > 29 - 4]).toEqual([true, true, true]);
    // Tufts of grass on the lawn before the flowers, and a butterfly after them that flies a path of its own, its two wings beating.
    expect([count(spring, "#spring-grass > path") > 40, count(spring, "#flowers + g .spring-butterfly .spring-wing"), count(spring, ".spring-butterfly")]).toEqual([true, 2, 1]);
    expect(read("ambience/room/spring.css")).toMatch(/\.spring-butterfly\{animation:spring-butterfly \d+s/);
    // The two cherry trees: opaque crowns with small petals, nothing translucent and no branch drawn over them; one small cloud lower than the others, in the middle of the sky.
    expect([count(spring, "#trees [fill-opacity]"), count(spring, "#trees [stroke-opacity]"), count(spring, "#trees > ellipse[transform]") > 100]).toEqual([0, 0, true]);
    const heights = [...spring.querySelectorAll(".spring-cloud > g:first-child > g")].map((cloud) => Number(cloud.getAttribute("transform")!.match(/translate\([\d.]+ ([\d.]+)/)![1]));
    expect([heights.filter((y) => y > 200).length, heights.filter((y) => y < 150).length]).toEqual([1, 7]);
    // A pastel afternoon: the sky's five colours (its top no lighter than the muted text on a side panel allows), the lawn pale by the buildings, and a veil behind the nearest row that dims the slits between its buildings.
    expect([...spring.querySelectorAll("#sky4 stop")].map((stop) => stop.getAttribute("stop-color"))).toEqual(["#4a6cc4", "#aca4d8", "#d6b4cf", "#f2c8c2", "#f8d5c0"]);
    expect([spring.querySelector("#near")!.firstElementChild!.getAttribute("opacity"), spring.querySelector("#haze4 stop:last-child")!.getAttribute("stop-color")]).toEqual(["0.6", "#7cc862"]);
    // A rosy daylight on the desk and the sill, and a slant of it across the desk in nested polygons: no filter.
    const light = spring.querySelector("#window-light")!;
    expect([light.children.length, count(light, "[filter]"), count(light, "#spring-slant > polygon")]).toEqual([3, 0, 8]);
    expect(new Set(flowers.map((flower) => flower.getAttribute("style"))).size).toBeGreaterThan(20);
    cleanup();
    const summer = (await show("summer")).svg;
    expect([count(summer, ".summer-gulls"), count(summer, ".summer-gull"), count(summer, ".summer-ice"), count(summer, ".steam, .steam2")]).toEqual([1, 12, 3, 0]);
    // Two green trees (#466), standing still (no breeze): no translucent dot, small leaves instead, the side toward the sun warm and the other in green shade.
    expect([count(summer, "#trees > g"), count(summer, "#trees circle[fill-opacity]"), count(summer, "#trees g > ellipse") > 90]).toEqual([2, 0, true]);
    expect([count(summer, '#trees circle[fill="#c9bd56"]') > 0, count(summer, '#trees circle[fill="#4c7340"]') > 0]).toEqual([true, true]);
    expect([count(summer, "[class*='breeze']"), count(summer, "#trees [style]"), read("ambience/room/summer.css").includes("breeze")]).toEqual([0, 0, false]);
    // A lawn under the buildings with a broken hedge: three silhouettes a group (behind, in front, at the foot), nothing lit by a dot, the groups not evenly spaced.
    const hedge = [...summer.querySelectorAll("#summer-lawn > path")];
    expect([count(summer, "#summer-lawn > rect"), hedge.length % 3, hedge.length >= 12, count(summer, "#summer-lawn circle, #summer-lawn ellipse")]).toEqual([2, 0, true, 0]);
    const spans = hedge.slice(0, hedge.length / 3).map((el) => el.getAttribute("d")!.match(/^M(-?[\d.]+).* L(-?[\d.]+) /)!.slice(1).map(Number));
    const gaps = spans.slice(1).map(([from], i) => from! - spans[i]![1]!);
    expect(Math.max(...gaps) / Math.min(...gaps)).toBeGreaterThan(5);
    // Eight stars (#466), all in the dark top of the sky: above the sun, which starts at y 118.
    const stars = [...summer.querySelectorAll("#stars > .summer-star")];
    expect(stars).toHaveLength(8);
    for (const star of stars) expect(Number(star.getAttribute("cy"))).toBeLessThan(118);
  });

  it("share one room, which only Summer recolours, but for the mantel, the fire, its light and the way the shadows fall", async () => {
    const frame = async (season: Season) => {
      const { svg } = await show(season);
      const parts = [...svg.children].filter((el) => !["defs"].includes(el.tagName) && !el.hasAttribute("clip-path") && !["fireplace", "hearth-light", "desk-shadows", "window-light"].includes(el.id)).map((el) => el.outerHTML);
      cleanup();
      return parts;
    };
    const [autumn, winter, spring, summer] = [await frame("autumn"), await frame("winter"), await frame("spring"), await frame("summer")];
    expect(winter).toEqual(autumn);
    expect(spring).toEqual(autumn);
    expect(summer).toHaveLength(autumn.length);
    expect(summer).not.toEqual(autumn);
  });

  it("have a fireplace right of the window that no window shows whole: lit in Winter, behind its screen otherwise, the mantel dressed for the season", async () => {
    const mantels: Record<Season, string> = { winter: "[fill='#7a3418']", spring: "[fill='#f08aa0']", summer: "[fill='#2f8fd0']", autumn: "[fill='#d9782c']" };
    for (const season of SEASONS) {
      const { svg } = await show(season);
      const fireplace = svg.querySelector("#fireplace")!;
      // The breast, the mantel and the opening go on to the scene's right edge, x 1920: the group is scaled by 1.3 about x 1440.
      expect(fireplace).toHaveAttribute("transform", "translate(1440 720) scale(1.3) translate(-1440 -640)");
      const reach = (d: string) => 1440 + (Math.max(...[...d.matchAll(/H(\d+)/g)].map((m) => Number(m[1]))) - 1440) * 1.3;
      const [breast, opening] = [fireplace.querySelector("[fill='url(#fpBreast)']")!, fireplace.querySelector("[fill='#241410']")!];
      expect(reach(breast.getAttribute("d")!)).toBeGreaterThanOrEqual(1920);
      expect(reach(opening.getAttribute("d")!)).toBeGreaterThanOrEqual(1920);
      expect(count(fireplace, mantels[season]), season).toBeGreaterThan(0);
      const lit = season === "winter";
      expect([count(fireplace, ".winter-flame"), count(fireplace, ".winter-spark"), count(fireplace, "[fill='url(#fpDoor)']")]).toEqual(lit ? [6, 36, 0] : [0, 0, 1]);
      // A lit fire has depth: a third flame behind the two, embers, its back wall in brick, and its light on the stone around it. No smoke or heat drawn over it.
      expect([".winter-flame-c", ".winter-ember", ".winter-heat", "[clip-path='url(#fpBoxClip)']", "[clip-path='url(#fpBreastClip)'] > .winter-fire-glow"].map((s) => count(fireplace, s))).toEqual(lit ? [6, 24, 0, 1, 3] : [0, 0, 0, 0, 0]);
      // A spark dies inside the firebox: the arch's top is y 414, and none rises to it.
      const rise = Number(read("ambience/room/winter.css").match(/@keyframes winter-spark\{.*?100%\{transform:translate\(-?\d+px,-(\d+)px\)/)![1]);
      for (const spark of fireplace.querySelectorAll(".winter-spark")) expect(Number(spark.getAttribute("cy")) - rise).toBeGreaterThan(422);
      // The breast's lit side stops under the mantel: it is drawn before it, so no pale strip crosses the mantel's end.
      const all = [...fireplace.querySelectorAll("*")];
      expect(all.indexOf(fireplace.querySelector("[fill='#fff'][width='3']")!)).toBeLessThan(all.indexOf(fireplace.querySelector("[fill='#5a3824']")!));
      // Each course of bricks has a lit edge under it, to the fireplace's far end, and the mantel shades the stone below it.
      const litCourses = fireplace.querySelector("#fireplace-lit")!;
      expect(reach(litCourses.getAttribute("d")!)).toBeGreaterThanOrEqual(1920);
      expect(count(fireplace, "[fill='url(#shade4)']")).toBe(1);
      // The fire lights the room in Winter; in the others a warm light lies on the desk's right corner, and on the left one too in Spring and Autumn. In Summer (#454) the window lights the bricks and the desk's left corner as well.
      const light = [...svg.querySelector("#hearth-light")!.children];
      expect(light.map((el) => el.getAttribute("class"))).toEqual(lit ? ["winter-fire-glow", "winter-fire-glow"] : season === "summer" ? [null, null, null] : [null, null]);
      cleanup();
    }
  });

  it("cast soft shadows away from their light: to the left of a fire or a lamp at the right, towards us from the window's daylight", async () => {
    const mantelShadows: Record<Season, number> = { winter: 2, spring: 2, summer: 2, autumn: 2 };
    for (const season of SEASONS) {
      const { svg } = await show(season);
      // Under the pot, the drink, the notebook and the two pencils, right after the desk and before anything standing on it.
      const shadows = svg.querySelector("#desk-shadows")!;
      expect(shadows.previousElementSibling).toHaveAttribute("fill", "url(#lamp4)");
      expect(shadows.querySelectorAll("ellipse, path, rect")).toHaveLength(5);
      for (const el of shadows.querySelectorAll("ellipse, path, rect")) expect(el.getAttribute("filter")).toMatch(/^url\(#blur(S|L)4\)$/);
      const hearth = season === "winter" || season === "autumn";
      expect(shadows.querySelector("ellipse")).toHaveAttribute("cx", hearth ? "124" : "150");
      // Under the two trees, and under what stands on the mantel.
      expect(count(svg, "#trees > ellipse[filter='url(#blurL4)']")).toBe(2);
      expect(count(svg, "#fireplace ellipse[fill='#1a0c06'][filter='url(#blurS4)']"), season).toBe(mantelShadows[season]);
      cleanup();
    }
  });

  it("draw what goes into or over a thing after it: the pencil's tip joined to it and clear of the cup, plants in their pots, the bear's feet over its swimsuit", async () => {
    const at = (parent: Element, selector: string) => [...parent.querySelectorAll("*")].indexOf(parent.querySelector(selector)!);
    for (const season of ["autumn", "spring"] as const) {
      const { svg } = await show(season);
      const fireplace = svg.querySelector("#fireplace")!;
      if (season === "spring") expect(at(fireplace, "[fill='#b65f3e']")).toBeGreaterThan(at(fireplace, "[fill='#6f9a52']"));
      const pencils = svg.querySelector("#pencils")!;
      expect(pencils).toHaveAttribute("transform", "translate(30 5)");
      const [tip, green] = [...pencils.children];
      expect([tip!.getAttribute("fill"), tip!.getAttribute("y"), green!.getAttribute("fill"), green!.getAttribute("y")]).toEqual(["#e8c9a0", "664", "#2f6b57", "664"]);
      expect(Number(tip!.getAttribute("x")) + Number(tip!.getAttribute("width"))).toBeGreaterThan(Number(green!.getAttribute("x")));
      cleanup();
    }
    const bear = (await show("summer")).svg.querySelector("#fireplace")!;
    expect(at(bear, "[fill='#e3c39a'][cy='326']")).toBeGreaterThan(at(bear, "[fill='#2f8fd0']"));
  });

  it("keep one lamp and one plant on the mantel all year (#443), the lamp lit but in Summer (#454), when the sun lights the room: the plant in leaf, nearly bare, in flower, and out in the sun in Summer, when the bear sits there", async () => {
    const plants: Record<Season, [string, number]> = { autumn: ["ellipse[rx='10']", 6], winter: ["ellipse[fill='#7a3418']", 2], spring: ["[fill='#f08aa0'], [fill='#f6c453'], [fill='#e8607a']", 3], summer: ["rect[fill='#15171c']", 2] };
    for (const season of SEASONS) {
      const { svg } = await show(season);
      const fireplace = svg.querySelector("#fireplace")!;
      expect(fireplace.querySelectorAll("[fill='url(#mantelShade4)']"), season).toHaveLength(1);
      if (season === "summer") {
        // Off: no glow, nothing that dips, and its shade dark.
        expect([count(fireplace, ".lamp-light"), count(fireplace, ".lamp-dark"), count(fireplace, "[fill='url(#mantelGlow4)']")]).toEqual([0, 0, 0]);
        expect(fireplace.querySelector("path[fill='#3a2010']")).toHaveAttribute("opacity", "0.42");
        expect(svg.querySelector("[fill='url(#lamp4)']")).toHaveAttribute("opacity", "0.35");
      } else {
      // The glow and the brighter edges of the bricks near it are clipped to the chimney breast above the mantel, which starts at x 1296.
      const glow = fireplace.querySelector("[clip-path='url(#mantelClip4)']")!;
      expect([glow.querySelectorAll("[fill='url(#mantelGlow4)']").length, glow.querySelectorAll("[stroke='url(#mantelLines4)']").length]).toEqual([1, 1]);
      const clip = svg.querySelector("#mantelClip4 rect")!;
      expect([clip.getAttribute("x"), Number(clip.getAttribute("y")) + Number(clip.getAttribute("height"))]).toEqual(["1296", 336]);
      // Now and then the lamp dips: its light on the bricks and the mantel fades, and its shade darkens. Without motion the shade is not dark.
      expect(glow.closest(".lamp-light")).not.toBeNull();
      expect(fireplace.querySelectorAll(".lamp-dark")).toHaveLength(1);
      expect(fireplace.querySelector(".lamp-dark")).toHaveAttribute("opacity", "0");
      // The dip animates opacity, which would replace an opacity of the element's own: what fades is a group around it.
      for (const el of fireplace.querySelectorAll(".lamp-light")) expect([el.tagName, el.hasAttribute("opacity")]).toEqual(["g", false]);
        expect(svg.querySelector("[fill='url(#lamp4)']")!.hasAttribute("opacity")).toBe(false);
      }
      // Beside the lamp, 100 to its right, the season's plant; in Summer the bear. Nothing else: no pumpkin, candles, holly or ball.
      const beside = fireplace.querySelector("g[transform='translate(100 0)']")!;
      expect(beside.querySelectorAll(plants[season][0]), season).toHaveLength(plants[season][1]);
      expect(beside.querySelectorAll("[fill='#b65f3e']"), season).toHaveLength(season === "summer" ? 0 : 1);
      expect(fireplace.querySelectorAll("[fill='#e58a3a'], [class^='winter-candle'], [fill='#3f7a4c'], [fill='url(#ball4)']"), season).toHaveLength(0);
      if (season === "winter") expect(beside.querySelector("path[stroke]")).toHaveAttribute("stroke", "#2e1a10");
      const [lampShadow, besideShadow] = [...fireplace.querySelectorAll("ellipse[fill='#1a0c06']")];
      expect(lampShadow).toHaveAttribute("cx", "1346");
      expect(beside.contains(besideShadow!)).toBe(true);
      // The mug stands in its saucer: its bottom is a curve. Summer has a glass.
      if (season !== "summer") expect(svg.querySelector("[fill='url(#mug4)']")!.getAttribute("d")).toContain("Q470 718");
      cleanup();
    }
  });

  it("has in Summer no aurora but a sun that gives light: soft rays that turn, a halo, a spill over the far buildings (#454)", async () => {
    const summer = (await show("summer")).svg;
    expect([count(summer, "#aurora"), count(summer, "[class*='aurora']"), count(summer, "image")]).toEqual([0, 0, 0]);
    expect(readFileSync(`${process.cwd()}/src/ambience/room/summer.css`, "utf8")).not.toContain("aurora");
    // Eleven rays, each four wedges from the sun's centre, one inside the other, so that its edges fade with no blur: the group turns.
    const rays = summer.querySelector(".summer-rays")!;
    expect(rays.parentElement).toHaveAttribute("transform", "translate(760 236)");
    expect([rays.children.length, count(summer, ".summer-rays"), rays.hasAttribute("filter")]).toEqual([44, 1, false]);
    for (const wedge of rays.children) expect(wedge.getAttribute("d")).toMatch(/^M0 0 L/);
    expect(new Set([...rays.children].map((wedge) => wedge.getAttribute("d"))).size).toBe(44);
    // Nothing of a ray shows inside the sun's rim, which is 118 from its centre: the gradient starts clear there.
    const stops = [...summer.querySelectorAll("#sunrays4 stop")];
    expect([summer.querySelector("#sunrays4")!.getAttribute("r"), stops[0]!.getAttribute("offset"), stops[0]!.getAttribute("stop-opacity")]).toEqual(["900", "0.125", "0"]);
    expect(Math.max(...stops.map((stop) => Number(stop.getAttribute("stop-opacity"))))).toBeLessThan(0.25);
    // Behind the sun: the rays, then the halo, which breathes with the glow. The spill lies over the far buildings and under the nearer ones.
    const halo = summer.querySelector("[fill='url(#sunhalo4)']")!;
    expect([halo.getAttribute("class"), halo.getAttribute("cx"), halo.getAttribute("cy"), halo.getAttribute("r")]).toEqual(["summer-glow", "760", "236", "420"]);
    expect(rays.parentElement!.nextElementSibling).toBe(halo);
    expect(halo.nextElementSibling).toHaveAttribute("id", "sun");
    const spill = summer.querySelector("[fill='url(#sunspill4)']")!;
    expect([spill.previousElementSibling!.id, spill.nextElementSibling!.id]).toEqual(["far", "mid"]);
    // The sky's top is lighter than it was, and still dark enough for a panel's text (the test above).
    expect([...summer.querySelectorAll("#sky4 stop")].map((stop) => stop.getAttribute("stop-color"))).toEqual(["#5f4a9c", "#a2589a", "#e06c86", "#f68a5c", "#ffb45e"]);
  });

  it("has in Summer drops on the glass, two of which run down, and a room lit by the window (#454)", async () => {
    const summer = (await show("summer")).svg;
    const drops = summer.querySelector("#condensation")!;
    expect([count(drops, "ellipse"), count(drops, ".summer-run"), count(drops, ".summer-run line")]).toEqual([7, 2, 2]);
    expect(new Set([...drops.querySelectorAll(".summer-run")].map((run) => run.getAttribute("style"))).size).toBe(2);
    // A drop that runs stays on the glass, whose sides are x 424 to 516 at its rim (y 596) and 436 to 504 at its foot (y 706): it goes 78 down at the most.
    const fall = Number(read("ambience/room/summer.css").match(/@keyframes summer-run\{.*?100%\{transform:translateY\((\d+)px\)/)![1]);
    for (const drop of drops.querySelectorAll("ellipse")) {
      const [x, y] = [Number(drop.getAttribute("cx")), Number(drop.getAttribute("cy")) + (drop.closest(".summer-run") ? fall : 0)];
      const inset = (12 * (y - 596)) / 110;
      expect(y).toBeLessThan(704);
      expect(x).toBeGreaterThan(424 + inset + 3);
      expect(x).toBeLessThan(516 - inset - 3);
    }
    // The window's light: on the desk and along the sill under the shadows and the things, on the bricks and the lower left corner over them.
    const desk = summer.querySelector("#window-light")!;
    // and a faint slant of the sunset across the desk (#466): two bands, each of polygons one inside the other, so that their edges fade with no blur
    expect([desk.children.length, desk.nextElementSibling!.getAttribute("fill"), count(desk, "[filter]"), count(desk, "#summer-slant > polygon")]).toEqual([3, "url(#lamp4)", 0, 8]);
    // The sun (#466) is one whole disc with soft wisps over its lower half, clipped to it: no band cut out of it.
    const sun = summer.querySelector("#sun")!;
    expect([count(sun, "circle[fill='url(#sunretro4)']"), count(sun, "[clip-path='url(#sundisc4)'] > ellipse"), count(summer, "[id^='sunband4']")]).toEqual([1, 6, 0]);
    const room = [...summer.querySelector("#hearth-light")!.children].map((el) => el.getAttribute("fill"));
    expect(room).toEqual(["url(#bricklight4)", "url(#floorgold4)", "url(#fpGlow)"]);
    for (const season of ["autumn", "winter"] as const) {
      cleanup();
      expect(count((await show(season)).svg, "#window-light")).toBe(0);
    }
  });

  it("rest out of sight where they fall, and are drawn twice a window apart where they cross", async () => {
    // With no animation an element is where it is drawn: the glass is x 40 to 1290, y 0 to 600.
    for (const [season, falling] of [["autumn", ".autumn-leaf"], ["spring", ".spring-petal"]] as const) {
      const { svg } = await show(season);
      for (const el of svg.querySelectorAll(falling)) expect(Number(el.getAttribute("cy")) + Number(el.getAttribute("ry"))).toBeLessThan(0);
      cleanup();
    }
    const spring = (await show("spring")).svg;
    for (const cloud of spring.querySelectorAll(".spring-cloud")) {
      const xs = [...cloud.children].map((path) => Number(path.getAttribute("transform")!.match(/translate\((-?[\d.]+)/)![1]));
      expect(xs).toHaveLength(2);
      expect(xs[0]! - xs[1]!).toBe(1250);
    }
    cleanup();
    // Autumn's haze is one image twice the glass wide that covers the window (#450); it stands still (#474): the stylesheet does not move it.
    const haze = (await show("autumn")).svg.querySelector("#autumn-haze")!;
    expect([haze.getAttribute("x"), haze.getAttribute("width")].map(Number)).toEqual([1290 - 2500, 2500]);
    expect(seasonCss.autumn).not.toContain("autumn-haze");
    // (#474) The haze is faint, and under the trees lies a dull ground: a rect with a pale edge, a soft shade under each tree with no filter, and piles of fallen leaves at no regular step, more of them by the trunks.
    const autumnScene = haze.closest("svg")!;
    expect(haze.getAttribute("opacity")).toBe("0.55");
    const ground = autumnScene.querySelector("#autumn-ground")!;
    expect([count(ground, "rect"), count(ground, "ellipse[fill='url(#autumntreeshade4)']"), count(ground, "[filter]"), count(ground, "ellipse[transform]") > 80]).toEqual([2, 2, 0, true]);
    const leafXs = [...ground.querySelectorAll("ellipse[transform]")].map((leaf) => Number(leaf.getAttribute("cx")));
    expect(leafXs.filter((x) => x > 980).length / leafXs.length).toBeGreaterThan(0.4);
    // The two trees: opaque crowns with small leaves, nothing translucent and no branch drawn over them, one in rust and one in copper.
    expect([count(autumnScene, "#trees [fill-opacity]"), count(autumnScene, "#trees [stroke-opacity]"), count(autumnScene, "#trees > ellipse[transform]") > 120]).toEqual([0, 0, true]);
    expect([count(autumnScene, '#trees circle[fill="#b5562b"]') > 0, count(autumnScene, '#trees circle[fill="#c9813a"]') > 0]).toEqual([true, true]);
    cleanup();
    const summer = (await show("summer")).svg;
    const flocks = [...summer.querySelector(".summer-gulls")!.children];
    expect(flocks).toHaveLength(2);
    expect(flocks[1]).toHaveAttribute("transform", "translate(-1250 0)");
    expect(flocks[0]!.children).toHaveLength(flocks[1]!.children.length);
  });

  it("have a sill plant with soft shade and no shine, and in Winter the Harbour's faint veil in the sky (#472)", async () => {
    const { svg } = await show("winter");
    // The plant: seven leaves, each a face with one darker shape along its lower side and nothing lighter over it; three base greens; its pot before it.
    const plant = svg.querySelector("#sill-plant")!;
    const leaves = [...plant.querySelectorAll(":scope > g")];
    expect(leaves.map((leaf) => [...leaf.children].map((el) => el.tagName))).toEqual(Array(7).fill(["ellipse", "path"]));
    expect(new Set(leaves.map((leaf) => leaf.firstElementChild!.getAttribute("fill")))).toEqual(new Set(["#93a85e", "#8ca357", "#859d50"]));
    expect(new Set(leaves.map((leaf) => leaf.lastElementChild!.getAttribute("fill")))).toEqual(new Set(["#748c45"]));
    expect(plant.querySelector("path[fill='url(#pot4)']")).not.toBeNull();
    // The veil: three long pale ellipses straight after the sky, under the moon, barely there.
    const veil = svg.querySelector("#winter-sky-veil")!;
    expect([veil.previousElementSibling!.getAttribute("fill"), veil.getAttribute("opacity"), count(veil, "ellipse"), count(veil, "[filter]")]).toEqual(["url(#sky4)", "0.5", 3, 0]);
    expect(veil.compareDocumentPosition(svg.querySelector("#moon")!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    for (const season of ["autumn", "spring", "summer"] as const) {
      cleanup();
      const other = (await show(season)).svg;
      expect([count(other, "#winter-sky-veil"), count(other, "#sill-plant > g")], season).toEqual([0, 7]);
    }
  });

  it("are loaded one at a time: the backdrop imports each on demand and none up front", () => {
    const backdrop = read("ambience/Backdrop.tsx");
    for (const name of ["Autumn", "Winter", "Spring", "Summer"]) {
      expect(backdrop).toContain(`lazy(() => import("./room/${name}"))`);
      expect(backdrop).not.toMatch(new RegExp(`^import .* from "\\./room/${name}"`, "m"));
    }
  });
});
